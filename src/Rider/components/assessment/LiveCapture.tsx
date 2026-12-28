import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Camera, CarFront, Check, Clock, X } from "lucide-react";
import {
  SHOT_SECONDS,
  VIDEO_MAX_SECONDS,
  VIDEO_MIN_SECONDS,
  mmss,
  type Capture,
} from "../../lib/assessment";

/**
 * Full-screen LIVE camera for the assessment.
 * - Uses getUserMedia only: there is deliberately no file input, so photos and
 *   documents can't come from the gallery.
 * - Every shot has a 2-minute timer; when it runs out (or the photo is too
 *   dark) the "Retake this shot" sheet appears.
 * - Timestamp + GPS location are recorded with every capture.
 */

type RetakeReason = "dark" | "expired" | "short" | "camera";

interface Props {
  mode?: "photo" | "video";
  /** Pill text, e.g. "Front-left corner · 5 of 13 exterior". */
  title: string;
  /** Instruction pill shown over the frame. */
  hint: string;
  facing?: "environment" | "user";
  /** Icon shown inside the frame until the camera is ready. */
  icon?: ReactNode;
  /** Epoch ms when the whole assessment session ends. */
  sessionEndsAt?: number;
  shotSeconds?: number;
  onCapture: (c: Capture) => void;
  onClose: () => void;
  onSessionExpired?: () => void;
  /** Video only: instruction card shown above the frame. */
  videoCard?: { icon: ReactNode; text: string };
  /** Video only: code the driver must say aloud (walk-around). */
  code?: string;
  /** Video only: walk-around checkpoints the driver taps as they pass them. */
  checkpoints?: string[];
}

/** Average brightness (0–255) of a frame, sampled on a tiny canvas. */
function brightness(video: HTMLVideoElement): number {
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 48;
  const ctx = c.getContext("2d");
  if (!ctx) return 255;
  ctx.drawImage(video, 0, 0, 48, 48);
  const { data } = ctx.getImageData(0, 0, 48, 48);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) {
    sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return sum / (data.length / 4);
}

const REASONS: Record<
  RetakeReason,
  { chip: string; tone: string; body: string }
> = {
  dark: {
    chip: "Too dark",
    tone: "bg-[#FCE4E4] text-[#E8542F]",
    body: "The photo was too dark. Move to a brighter spot and keep the whole car in the frame.",
  },
  expired: {
    chip: "Shot expired",
    tone: "bg-[#FDF1DC] text-[#B4700F]",
    body: "The shot timer ran out. Move to a brighter spot and keep the whole car in the frame.",
  },
  short: {
    chip: "Too short",
    tone: "bg-[#FDF1DC] text-[#B4700F]",
    body: `Clips must be at least ${VIDEO_MIN_SECONDS} seconds long. Record it again.`,
  },
  camera: {
    chip: "Camera blocked",
    tone: "bg-[#FCE4E4] text-[#E8542F]",
    body: "We couldn't open your camera. Allow camera access for this app, then try again. Gallery uploads are not allowed.",
  },
};

export default function LiveCapture({
  mode = "photo",
  title,
  hint,
  facing = "environment",
  icon,
  sessionEndsAt,
  shotSeconds = SHOT_SECONDS,
  onCapture,
  onClose,
  onSessionExpired,
  videoCard,
  code,
  checkpoints,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const geoRef = useRef<{ lat?: number; lng?: number }>({});

  const [ready, setReady] = useState(false);
  const [shotLeft, setShotLeft] = useState(shotSeconds);
  const [sessionLeft, setSessionLeft] = useState(() =>
    sessionEndsAt ? Math.max(0, (sessionEndsAt - Date.now()) / 1000) : null,
  );
  const [reason, setReason] = useState<RetakeReason | null>(null);
  const [recording, setRecording] = useState(false);
  const [recSecs, setRecSecs] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [marks, setMarks] = useState<string[]>([]);
  const marksRef = useRef<string[]>([]);
  marksRef.current = marks;

  /* camera on / off */
  useEffect(() => {
    let cancelled = false;
    setReady(false);
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facing },
            // 720p keeps the 5–30s clips small enough to upload on mobile data
            width: { ideal: mode === "video" ? 1280 : 1920 },
          },
          audio: mode === "video",
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          await v.play().catch(() => {});
        }
        setReady(true);
      } catch {
        if (!cancelled) setReason("camera");
      }
    })();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [facing, mode, attempt]);

  /* location, best effort */
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (p) =>
        (geoRef.current = { lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30_000 },
    );
  }, []);

  /* shot timer (2 min) + session timer */
  const paused = reason !== null || recording;
  useEffect(() => {
    if (reason !== null) return;
    const id = window.setInterval(() => {
      if (sessionEndsAt) {
        const left = Math.max(0, (sessionEndsAt - Date.now()) / 1000);
        setSessionLeft(left);
        if (left <= 0) onSessionExpired?.();
      }
      if (!recording && mode === "photo") setShotLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [reason, recording, sessionEndsAt, onSessionExpired, mode]);

  useEffect(() => {
    if (!paused && shotLeft <= 0) setReason("expired");
  }, [shotLeft, paused]);

  /* recording elapsed */
  const stopRecording = useCallback(() => {
    const r = recorderRef.current;
    if (r && r.state !== "inactive") r.stop();
  }, []);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      setRecSecs((s) => {
        if (s + 1 >= VIDEO_MAX_SECONDS) stopRecording();
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [recording, stopRecording]);

  const retake = () => {
    setReason(null);
    setShotLeft(shotSeconds);
    setRecSecs(0);
    if (!streamRef.current?.active) setAttempt((a) => a + 1);
  };

  const takePhoto = () => {
    const v = videoRef.current;
    if (!v || !ready || !v.videoWidth) return;
    if (brightness(v) < 38) {
      setReason("dark");
      return;
    }
    const scale = Math.min(1, 1600 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(v.videoWidth * scale);
    c.height = Math.round(v.videoHeight * scale);
    c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    c.toBlob(
      (blob) => {
        if (!blob) return;
        onCapture({
          kind: "photo",
          blob,
          takenAt: new Date().toISOString(),
          ...geoRef.current,
        });
      },
      "image/jpeg",
      0.85,
    );
  };

  const startRecording = () => {
    const stream = streamRef.current;
    if (!stream || !ready) return;
    const mime = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find(
      (m) => MediaRecorder.isTypeSupported?.(m),
    );
    const rec = new MediaRecorder(stream, {
      ...(mime ? { mimeType: mime } : {}),
      videoBitsPerSecond: 1_500_000,
      audioBitsPerSecond: 64_000,
    });
    chunksRef.current = [];
    const startedAt = Date.now();
    rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
    rec.onstop = () => {
      const secs = (Date.now() - startedAt) / 1000;
      setRecording(false);
      if (secs < VIDEO_MIN_SECONDS) {
        setReason("short");
        return;
      }
      onCapture({
        kind: "video",
        blob: new Blob(chunksRef.current, {
          type: rec.mimeType || "video/webm",
        }),
        takenAt: new Date().toISOString(),
        durationSec: Math.round(secs),
        marks: marksRef.current.length ? marksRef.current : undefined,
        ...geoRef.current,
      });
    };
    recorderRef.current = rec;
    setRecSecs(0);
    setMarks([]);
    rec.start(500);
    setRecording(true);
  };

  const onShutter = () => {
    if (mode === "photo") return takePhoto();
    return recording ? stopRecording() : startRecording();
  };

  const info = reason ? REASONS[reason] : null;
  const expiredTone = shotLeft <= 15 && !recording;

  return (
    <div className="fixed inset-0 z-[80] flex justify-center bg-[#120E1B] font-outfit text-white">
      <div className="relative flex h-full w-full max-w-[480px] flex-col px-[clamp(14px,4.5vw,24px)] pb-[clamp(16px,3dvh,28px)] pt-[clamp(14px,3dvh,26px)]">
        {mode === "video" ? (
          <>
            {/* video top bar */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close camera"
                className="flex items-center justify-center rounded-full h-11 w-11 shrink-0 bg-white/15"
              >
                <X size={20} />
              </button>
              {!code && (
                <div className="min-w-0 flex-1 truncate rounded-full bg-white/15 px-3 py-2.5 text-center text-[clamp(12px,3.4vw,16px)] font-semibold">
                  {title}
                </div>
              )}
              <div
                className={`ml-auto flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2.5 text-[clamp(12px,3.4vw,16px)] font-semibold ${
                  recording ? "bg-[#E8542F]" : "bg-[#6E43A3]"
                }`}
              >
                {recording ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-white" />
                ) : (
                  <Clock size={16} />
                )}
                {recording ? "REC " : ""}
                {mmss(recSecs)} / 0:{VIDEO_MAX_SECONDS}
              </div>
            </div>

            {/* instruction card */}
            {code ? (
              <div className="mt-4 rounded-3xl bg-white px-4 py-4 text-center text-[#2B2B2B]">
                <p className="text-[clamp(13px,3.7vw,16px)] font-medium text-[#6E7BA3]">
                  Say this code out loud
                </p>
                <div className="flex justify-center gap-3 mt-3">
                  {code.split("").map((d, i) => (
                    <span
                      key={i}
                      className="flex h-[clamp(48px,14vw,60px)] w-[clamp(46px,13vw,52px)] items-center justify-center rounded-2xl bg-[#F1E8FA] text-[clamp(28px,8vw,36px)] font-bold text-[#6E43A3]"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              videoCard && (
                <div className="mt-4 flex items-center gap-3.5 rounded-3xl bg-white px-4 py-3.5 text-[#2B2B2B]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FA] text-[#6E43A3]">
                    {videoCard.icon}
                  </span>
                  <span className="text-[clamp(13px,3.9vw,16px)] leading-snug">
                    {videoCard.text}
                  </span>
                </div>
              )
            )}

            {/* frame */}
            <div className="relative mt-4 min-h-0 flex-1 overflow-hidden rounded-[32px] border-2 border-dashed border-white/90">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`absolute inset-0 h-full w-full object-cover ${ready ? "opacity-100" : "opacity-0"}`}
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center text-white/40">
                  {icon ?? <CarFront size={120} strokeWidth={1.4} />}
                </div>
              )}
              {code && (
                <p className="absolute inset-x-0 bottom-[14%] px-6 text-center text-[clamp(13px,3.8vw,16px)] leading-snug text-white/80">
                  {hint}
                </p>
              )}
            </div>

            {checkpoints ? (
              <div className="mt-4 flex justify-center gap-2.5">
                {checkpoints.map((c) => {
                  const on = marks.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      disabled={!recording}
                      onClick={() =>
                        setMarks((m) => (m.includes(c) ? m : [...m, c]))
                      }
                      className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[clamp(13px,3.7vw,16px)] font-semibold ${
                        on
                          ? "bg-[#3DC46B] text-white"
                          : "bg-white/10 text-white"
                      }`}
                    >
                      {on && <Check size={16} />}
                      {c}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-[clamp(12px,3.5vw,15px)] text-white/70">
                Record at least {VIDEO_MIN_SECONDS} seconds. Maximum{" "}
                {VIDEO_MAX_SECONDS} seconds.
              </p>
            )}
          </>
        ) : (
          <>
            {/* top bar */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close camera"
                className="flex items-center justify-center rounded-full h-11 w-11 shrink-0 bg-white/15"
              >
                <X size={20} />
              </button>
              <div className="min-w-0 flex-1 truncate rounded-full bg-white/15 px-3 py-2.5 text-[clamp(11.5px,3.1vw,15px)] font-semibold">
                {title}
              </div>
              <div
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-2.5 text-[clamp(11.5px,3.1vw,15px)] font-semibold ${
                  expiredTone ? "bg-[#E8542F]" : "bg-[#6E43A3]"
                }`}
              >
                <Clock size={16} />
                {recording
                  ? `${mmss(recSecs)} / 0:${VIDEO_MAX_SECONDS}`
                  : `${mmss(Math.max(0, shotLeft))} left`}
              </div>
            </div>

            <p className="mt-2 text-[clamp(11px,3.1vw,13px)] text-white/60">
              {sessionLeft !== null && (
                <>Session ends in {mmss(sessionLeft)} · </>
              )}
              shot order set by the server
            </p>

            {/* viewfinder */}
            <div className="relative mt-2 min-h-0 flex-1 overflow-hidden rounded-[32px] border-2 border-dashed border-white/90">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`absolute inset-0 h-full w-full object-cover ${
                  facing === "user" ? "-scale-x-100" : ""
                } ${ready ? "opacity-100" : "opacity-0"}`}
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center text-white/40">
                  {icon ?? <CarFront size={120} strokeWidth={1.4} />}
                </div>
              )}

              <div className="absolute inset-x-0 bottom-[16%] flex flex-col items-center gap-3 px-4 text-center">
                <span className="rounded-full bg-[#2A2438]/90 px-5 py-2.5 text-[clamp(13px,3.8vw,16px)] font-semibold">
                  {hint}
                </span>
                <span className="text-[clamp(11px,3.2vw,14px)] leading-snug text-white/70">
                  Live camera only — gallery uploads are not allowed.
                  <br />
                  Each shot expires in 2 minutes.
                </span>
              </div>
            </div>

            <p className="mt-3 flex items-center justify-center gap-2 text-[clamp(12px,3.4vw,14px)] text-white/70">
              <Camera size={16} /> Live capture · timestamp and location
              recorded
            </p>
          </>
        )}

        {/* shutter */}
        <div className="flex justify-center mt-3">
          <button
            type="button"
            onClick={onShutter}
            disabled={!ready || reason !== null}
            aria-label={
              mode === "video"
                ? recording
                  ? "Stop recording"
                  : "Start recording"
                : "Take photo"
            }
            className="flex h-[84px] w-[84px] items-center justify-center rounded-full border-[5px] border-white disabled:opacity-40"
          >
            <span
              className={`block transition-all ${
                recording
                  ? "h-8 w-8 rounded-md bg-[#E8542F]"
                  : mode === "video"
                    ? "h-[60px] w-[60px] rounded-full bg-[#E8542F]"
                    : "h-[60px] w-[60px] rounded-full bg-white"
              }`}
            />
          </button>
        </div>

        {/* retake sheet */}
        {info && (
          <div className="absolute inset-0 z-10 flex flex-col justify-end bg-black/70">
            <div className="rounded-t-[32px] bg-white px-6 pb-7 pt-3 text-[#2B2B2B]">
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-[#CBD0DC]" />
              <div className="flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FDF1DC] text-[#B4700F]">
                  <Camera size={24} />
                </span>
                <div>
                  <h2 className="text-[clamp(18px,5vw,22px)] font-bold">
                    {reason === "camera"
                      ? "Camera unavailable"
                      : "Retake this shot"}
                  </h2>
                  <p className="mt-1 text-[clamp(13px,3.7vw,16px)] leading-snug text-[#6E7BA3]">
                    {info.body}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <span
                  className={`rounded-full px-3 py-1.5 text-[13px] font-semibold ${info.tone}`}
                >
                  {info.chip}
                </span>
                {reason === "dark" && shotLeft <= 0 && (
                  <span className="rounded-full bg-[#FDF1DC] px-3 py-1.5 text-[13px] font-semibold text-[#B4700F]">
                    Shot expired
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={retake}
                className="mt-5 h-14 w-full rounded-2xl bg-[#6E43A3] text-[clamp(16px,4.6vw,19px)] font-semibold text-white shadow-lg shadow-[#6E43A3]/30"
              >
                {reason === "camera"
                  ? "Try Again"
                  : reason === "short"
                    ? "Record Again"
                    : "Retake Photo"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
