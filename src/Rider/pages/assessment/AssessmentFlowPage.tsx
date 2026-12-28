import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import LiveCapture from "../../components/assessment/LiveCapture";
import {
  FlowScreen,
  Note,
  PrimaryButton,
} from "../../components/assessment/ui";
import { VEHICLE_BASICS_KEY } from "../VehicleBasicsPage";
import { useDriverVehicle } from "../../hooks/useAccountVehicle";
import {
  useAssessmentConsent,
  useSubmitAssessment,
} from "../../hooks/useAssessment";
import {
  saveAssessmentVehicle,
  slotForCapture,
  submitAssessmentDeclarations,
  submitAssessmentFace,
  submitAssessmentId,
  uploadAssessmentPhoto,
  uploadAssessmentVideo,
} from "../../api/assessment";
import {
  localSession,
  type AssessmentDetails,
  type AssessmentIdentity,
  type AssessmentSession,
  type Capture,
  type DamageEntry,
  type DeclarationAnswer,
} from "../../lib/assessment";

type UploadState = "uploading" | "done" | "error";

/** Declaration ids -> the keys the backend knows (safety-critical ones are fixed). */
const DECLARATION_KEYS: Record<string, string> = {
  body: "no_body_damage",
  interior: "no_interior_damage",
  mechanical: "no_mechanical_faults",
  ac: "ac_works",
};

const slug = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
import {
  ConsentStep,
  DetailsStep,
  DocumentsStep,
  DeclarationsStep,
  DamageStep,
  FACE_FRAMES,
  FaceStep,
  IdStep,
  PlatesStep,
  SafetyStep,
  ShotsStep,
  SubmitStep,
  VideosStep,
  type CaptureConfig,
  type FlowCtx,
} from "./steps";

const ORDER = [
  "consent",
  "id",
  "face",
  "details",
  "plates",
  "documents",
  "exterior",
  "interior",
  "safety",
  "videos",
  "declarations",
  "damage",
  "submit",
] as const;
type Step = (typeof ORDER)[number];

const EMPTY_DETAILS: AssessmentDetails = {
  plateNumber: "",
  make: "",
  model: "",
  year: "",
  colour: "",
  category: "Sedan",
  kind: "Mid-size sedan",
  seats: "4",
};

/**
 * Vehicle assessment flow (route: /driver/assessment).
 * One page owns the state; each step is a screen from ./steps.
 * Photos and videos only come from the live camera (components/assessment/LiveCapture).
 */
export default function AssessmentFlowPage() {
  const navigate = useNavigate();
  const { data: vehicle } = useDriverVehicle();

  const [step, setStep] = useState<Step>("consent");
  const [session, setSession] = useState<AssessmentSession | null>(null);
  const [expired, setExpired] = useState(false);
  const [identity, setIdentity] = useState<AssessmentIdentity>({
    mode: "nin",
    number: "",
  });
  const [details, setDetails] = useState<AssessmentDetails>(EMPTY_DETAILS);
  const [captures, setCaptures] = useState<Record<string, Capture>>({});
  const [declarations, setDeclarations] = useState<
    Record<string, DeclarationAnswer>
  >({});
  const [damage, setDamage] = useState<{
    none: boolean;
    items: Record<string, DamageEntry>;
  }>({ none: false, items: {} });
  const [active, setActive] = useState<CaptureConfig | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const consent = useAssessmentConsent();
  const submitMut = useSubmitAssessment();
  // Photos / videos upload in the background as they are captured.
  const [uploads, setUploads] = useState<Record<string, UploadState>>({});
  const uploadsRef = useRef(uploads);
  uploadsRef.current = uploads;
  // Steps already sent to the backend (so a retry after an error doesn't repeat them).
  const sentRef = useRef(new Set<string>());

  // Pre-fill what we already know about the vehicle.
  useEffect(() => {
    if (!vehicle) return;
    const full = vehicle.vehicleModel ?? "";
    const year = /\b(?:19|20)\d{2}\b/.exec(full)?.[0] ?? "";
    const [make = "", ...rest] = full.replace(year, "").trim().split(/\s+/);
    setDetails((d) => ({
      ...d,
      plateNumber: d.plateNumber || vehicle.plateNumber || "",
      make: d.make || make,
      model: d.model || rest.join(" "),
      year: d.year || year,
      seats: vehicle.capacity ? String(vehicle.capacity) : d.seats,
    }));
  }, [vehicle]);

  // New drivers: carry over what they typed on /register/vehicle-information.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(VEHICLE_BASICS_KEY);
      if (!raw) return;
      const b = JSON.parse(raw);
      const [make = "", ...rest] = String(b.vehicleModel ?? "").split(" ");
      setDetails((d) => ({
        ...d,
        plateNumber: d.plateNumber || b.plateNumber || "",
        make: d.make || make,
        model: d.model || rest.join(" "),
      }));
    } catch {
      /* ignore */
    }
  }, []);

  const idx = ORDER.indexOf(step as (typeof ORDER)[number]);
  const goBack = useCallback(() => {
    sentRef.current.clear(); // something may be edited: send it all again on submit
    if (idx <= 0) navigate(-1);
    else setStep(ORDER[idx - 1]);
  }, [idx, navigate]);
  const goNext = useCallback(() => {
    if (idx >= 0 && idx < ORDER.length - 1) setStep(ORDER[idx + 1]);
  }, [idx]);

  const ctx: FlowCtx | null = useMemo(
    () =>
      session && {
        session,
        identity,
        setIdentity,
        details,
        setDetails,
        captures,
        putCapture: (key, c) => setCaptures((p) => ({ ...p, [key]: c })),
        openCapture: setActive,
        declarations,
        setDeclarations,
        damage,
        setDamage,
        goTo: (st: string) => {
          sentRef.current.clear();
          if (ORDER.includes(st as Step)) setStep(st as Step);
        },
        next: goNext,
        back: goBack,
      },
    [
      session,
      identity,
      details,
      captures,
      declarations,
      damage,
      goNext,
      goBack,
    ],
  );

  // POST /assessment/consent, then the 45-minute capture session starts.
  const begin = async () => {
    setStarting(true);
    setStartError("");
    try {
      await consent.mutateAsync();
      setSession(localSession());
      setExpired(false);
      setStep("id");
    } catch (e: any) {
      setStartError(
        e?.message ?? "Couldn't start the assessment. Please try again.",
      );
    } finally {
      setStarting(false);
    }
  };

  const restart = () => {
    setCaptures({});
    setUploads({});
    sentRef.current.clear();
    setDeclarations({});
    setDamage({ none: false, items: {} });
    setSession(null);
    setActive(null);
    setExpired(false);
    setStep("consent");
  };

  /** Sends one capture to POST /assessment/photos or /videos. Throws on failure. */
  const inflightRef = useRef<Map<string, Promise<void>>>(new Map());
  // Uploads run one at a time (a phone on mobile data can't push several
  // videos in parallel without the connection dropping), and a capture that is
  // already uploading is never sent a second time.
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());

  const sendCapture = (key: string, c: Capture): Promise<void> => {
    const target = slotForCapture(key, c.kind);
    if (!target) return Promise.resolve();
    const existing = inflightRef.current.get(key);
    if (existing) return existing;
    setUploads((u) => ({ ...u, [key]: "uploading" }));
    const run = async () => {
      try {
        if (target.type === "video")
          await uploadAssessmentVideo(target.slot, c.blob, c.durationSec ?? 0);
        else await uploadAssessmentPhoto(target.slot, c.blob);
        setUploads((u) => ({ ...u, [key]: "done" }));
      } catch (e) {
        setUploads((u) => ({ ...u, [key]: "error" }));
        throw e;
      } finally {
        inflightRef.current.delete(key);
      }
    };
    const p = queueRef.current.then(run, run);
    queueRef.current = p.catch(() => {});
    inflightRef.current.set(key, p);
    return p;
  };

  const once = async (name: string, fn: () => Promise<unknown>) => {
    if (sentRef.current.has(name)) return;
    await fn();
    sentRef.current.add(name);
  };

  const doSubmit = async () => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const idCap = captures["id-document"];
      await once("id", () =>
        submitAssessmentId({
          idType: identity.mode === "nin" ? "nin" : "passport",
          // The backend validates documentNumber on every submission (even a NIN), so it always goes.
          documentNumber: identity.number,
          ...(identity.mode === "nin" ? { nin: identity.number } : {}),
          frontPhoto: idCap.blob,
        }),
      );
      await once("face", () =>
        submitAssessmentFace({
          selfie: captures["face-1"].blob,
          // selfie = first frame, the other 7 are the liveness images (backend: 6 to 8)
          livenessImages: Array.from(
            { length: FACE_FRAMES - 1 },
            (_, i) => captures[`face-${i + 2}`].blob,
          ),
        }),
      );
      await once("vehicle", () =>
        saveAssessmentVehicle({
          plateNumber: details.plateNumber.trim().toUpperCase().slice(0, 20),
          make: details.make.trim(),
          model: details.model.trim(),
          year: Number(details.year),
          colour: details.colour.trim(),
          category: details.category.toLowerCase(),
          kind: slug(details.kind),
          seats: Number(details.seats),
        }),
      );
      // Anything that hasn't finished uploading yet (or failed) goes now.
      for (const [key, c] of Object.entries(captures)) {
        if (!slotForCapture(key, c.kind)) continue;
        if (uploadsRef.current[key] === "done") continue;
        await sendCapture(key, c);
      }
      await once("declarations", () =>
        submitAssessmentDeclarations(
          Object.entries(declarations).map(([id, a]) => ({
            key: DECLARATION_KEYS[id] ?? id,
            answer: a.answer === "yes",
            ...(a.note ? { detail: a.note } : {}),
          })),
        ),
      );
      // TODO(backend): POST /assessment/damage needs the DamageItemDto fields
      // (multipart: damages = JSON array, photos[]). The damage map is kept
      // locally until that schema is shared.
      await submitMut.mutateAsync();
      navigate("/driver/assessment/result", { replace: true });
    } catch (e: any) {
      setSubmitError(e?.message ?? "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const leave = () => navigate("/driver/account");

  /* ---- screens ---- */
  if (expired) {
    return (
      <FlowScreen
        title="Session ended"
        subtitle="An assessment session lasts up to 45 minutes. Your captures were cleared, so please start again."
        onBack={leave}
        footer={<PrimaryButton onClick={restart}>Start Again</PrimaryButton>}
      >
        <Note tone="warn" icon={<AlertTriangle size={20} />}>
          Start earlier in the day so there is time for all live captures.
        </Note>
      </FlowScreen>
    );
  }

  if (step === "consent" || !ctx) {
    return (
      <ConsentStep
        onBack={() => navigate(-1)}
        onStart={begin}
        starting={starting}
        error={startError}
      />
    );
  }

  return (
    <>
      {step === "id" && <IdStep ctx={ctx} />}
      {step === "face" && <FaceStep ctx={ctx} />}
      {step === "details" && <DetailsStep ctx={ctx} />}
      {step === "plates" && <PlatesStep ctx={ctx} />}
      {step === "documents" && <DocumentsStep ctx={ctx} />}
      {step === "exterior" && <ShotsStep ctx={ctx} kind="exterior" />}
      {step === "interior" && <ShotsStep ctx={ctx} kind="interior" />}
      {step === "safety" && <SafetyStep ctx={ctx} />}
      {step === "videos" && <VideosStep ctx={ctx} />}
      {step === "declarations" && <DeclarationsStep ctx={ctx} />}
      {step === "damage" && <DamageStep ctx={ctx} />}
      {step === "submit" && (
        <SubmitStep
          ctx={ctx}
          submitting={submitting}
          error={submitError}
          onSubmit={doSubmit}
        />
      )}

      {active && (
        <LiveCapture
          key={active.key}
          mode={active.mode}
          facing={active.facing}
          title={active.title}
          hint={active.hint}
          icon={active.icon}
          code={active.code}
          checkpoints={active.checkpoints}
          videoCard={active.videoCard}
          sessionEndsAt={session?.endsAt}
          onSessionExpired={() => {
            setActive(null);
            setExpired(true);
          }}
          onClose={() => setActive(null)}
          onCapture={(c) => {
            ctx.putCapture(active.key, c);
            // Upload right away; a failure is retried when the driver submits.
            sendCapture(active.key, c).catch(() => {});
            const done = active.onDone;
            setActive(null);
            done?.();
          }}
        />
      )}
    </>
  );
}
