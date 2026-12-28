import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Armchair,
  Wind,
  Zap,
  Camera,
  Car,
  Check,
  ChevronRight,
  CarFront,
  FileText,
  Flame,
  IdCard,
  Info,
  Plus,
  Shield,
  Sun,
  Video,
} from "lucide-react";
import {
  CaptureTile,
  Chip,
  FlowScreen,
  Note,
  PrimaryButton,
  SelectField,
  ShotChips,
  TextField,
} from "../../components/assessment/ui";
import {
  DAMAGE_PANELS,
  DAMAGE_SEVERITIES,
  DAMAGE_TYPES,
  DECLARATIONS_PER_PAGE,
  DEFAULT_DECLARATIONS,
  VIDEO_CLIPS,
  clockTime,
  formatDate,
  type AssessmentDetails,
  type AssessmentIdentity,
  type AssessmentSession,
  type Capture,
  type DamageEntry,
  type DeclarationAnswer,
  type ShotSpec,
} from "../../lib/assessment";
import { useVehicleKinds } from "../../hooks/useAssessment";

export interface CaptureConfig {
  key: string;
  title: string;
  hint: string;
  mode?: "photo" | "video";
  facing?: "environment" | "user";
  icon?: ReactNode;
  code?: string;
  checkpoints?: string[];
  videoCard?: { icon: ReactNode; text: string };
  onDone?: () => void;
}

/** Everything a step needs from the flow page. */
export interface FlowCtx {
  session: AssessmentSession;
  identity: AssessmentIdentity;
  setIdentity: (i: AssessmentIdentity) => void;
  details: AssessmentDetails;
  setDetails: (d: AssessmentDetails) => void;
  captures: Record<string, Capture>;
  putCapture: (key: string, c: Capture) => void;
  openCapture: (cfg: CaptureConfig) => void;
  declarations: Record<string, DeclarationAnswer>;
  setDeclarations: (d: Record<string, DeclarationAnswer>) => void;
  damage: { none: boolean; items: Record<string, DamageEntry> };
  setDamage: (d: { none: boolean; items: Record<string, DamageEntry> }) => void;
  goTo: (step: string) => void;
  next: () => void;
  back: () => void;
}

const has = (ctx: FlowCtx, key: string) => !!ctx.captures[key];
const takenLabel = (ctx: FlowCtx, key: string) =>
  ctx.captures[key]
    ? `Captured · ${clockTime(ctx.captures[key].takenAt)}`
    : undefined;

/* ------------------------------------------------------------------ */
/*  1. Consent                                                         */
/* ------------------------------------------------------------------ */

const NEEDS: { icon: ReactNode; text: string }[] = [
  {
    icon: <IdCard size={20} />,
    text: "NIN and NIN slip (or passport / national ID)",
  },
  {
    icon: <FileText size={20} />,
    text: "Ownership, vehicle licence, roadworthiness, driver’s licence and insurance",
  },
  { icon: <Car size={20} />, text: "Your vehicle with plate and VIN visible" },
  {
    icon: <AlertTriangle size={20} />,
    text: "Fire extinguisher, warning triangle and first-aid box",
  },
  {
    icon: <Sun size={20} />,
    text: "Good light, and the car parked in the open",
  },
];

export function ConsentStep({
  onBack,
  onStart,
  starting,
  error,
}: {
  onBack: () => void;
  onStart: () => void;
  starting: boolean;
  error?: string;
}) {
  const [agreed, setAgreed] = useState(false);
  return (
    <FlowScreen
      title="Vehicle Assessment"
      subtitle="Your vehicle is checked every 3 months. One session lasts up to 45 minutes, so allow time for all live captures."
      onBack={onBack}
      footer={
        <PrimaryButton onClick={onStart} disabled={!agreed} loading={starting}>
          Start Assessment
        </PrimaryButton>
      }
    >
      <div className="p-5 bg-white shadow-sm rounded-3xl">
        <h2 className="text-[clamp(15px,4.2vw,18px)] font-bold text-[#2B2B2B]">
          What you’ll need
        </h2>
        <ul className="mt-4 space-y-4">
          {NEEDS.map((n) => (
            <li key={n.text} className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FA] text-[#6E43A3]">
                {n.icon}
              </span>
              <span className="text-[clamp(13px,3.8vw,16px)] leading-snug text-[#2B2B2B]">
                {n.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <Note tone="warn" icon={<Camera size={20} />}>
          Live camera only. Photos and documents can’t be uploaded from your
          gallery.
        </Note>
      </div>

      {error && (
        <div className="mt-4">
          <Note tone="danger" icon={<AlertTriangle size={20} />}>
            {error}
          </Note>
        </div>
      )}

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E6E8F0] bg-white p-4">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="sr-only"
        />
        <span
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
            agreed
              ? "bg-[#6E43A3] text-white"
              : "border-2 border-[#CFCBE0] bg-white"
          }`}
        >
          {agreed && <Check size={16} strokeWidth={3} />}
        </span>
        <span className="text-[clamp(12px,3.5vw,15px)] leading-snug text-[#6E7BA3]">
          I agree to my face and ID being processed to verify my identity, as
          described in the Privacy Notice (NDPA).
        </span>
      </label>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  2. Verify ID                                                       */
/* ------------------------------------------------------------------ */

export function IdStep({ ctx }: { ctx: FlowCtx }) {
  const { identity, setIdentity } = ctx;
  const nin = identity.mode === "nin";
  const captured = has(ctx, "id-document");
  const valid = nin
    ? /^\d{11}$/.test(identity.number)
    : identity.number.trim().length >= 6;

  return (
    <FlowScreen
      title="Verify Your ID"
      subtitle="Capture your NIN slip live. Outside Nigeria, use a passport or national ID."
      progress={8}
      onBack={ctx.back}
      footer={
        <PrimaryButton onClick={ctx.next} disabled={!valid || !captured}>
          Continue
        </PrimaryButton>
      }
    >
      <TextField
        label={
          nin
            ? "National Identification Number (NIN)"
            : "Passport / national ID number"
        }
        value={identity.number}
        onChange={(v) =>
          setIdentity({
            ...identity,
            number: nin ? v.replace(/\D/g, "").slice(0, 11) : v,
          })
        }
        placeholder={nin ? "11-digit NIN" : "ID number"}
        inputMode={nin ? "numeric" : "text"}
        maxLength={nin ? 11 : 20}
      />
      <div className="mt-4">
        <CaptureTile
          tall
          title={nin ? "NIN slip" : "Passport or national ID"}
          hint="Tap to open the camera"
          captured={captured}
          capturedLabel={takenLabel(ctx, "id-document")}
          onClick={() =>
            ctx.openCapture({
              key: "id-document",
              title: nin ? "NIN slip" : "Passport / national ID",
              hint: "Lay it flat and fill the frame",
              icon: <IdCard size={110} strokeWidth={1.4} />,
            })
          }
        />
      </div>
      <button
        type="button"
        onClick={() =>
          setIdentity({ mode: nin ? "passport" : "nin", number: "" })
        }
        className="mt-5 block w-full text-center text-[clamp(13px,3.8vw,16px)] font-semibold text-[#6E43A3]"
      >
        {nin
          ? "Not a Nigerian? Use passport or national ID"
          : "Nigerian? Use your NIN slip"}
      </button>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  3. Face verification (liveness prompts)                            */
/* ------------------------------------------------------------------ */

const FACE_PROMPTS = [
  "Look straight at the camera",
  "Turn your head slowly to the left",
  "Turn your head slowly to the right",
  "Blink twice",
];
// Two frames per prompt = 8 images. The backend wants a selfie plus 6 to 8 liveness images.
const FRAMES_PER_PROMPT = 2;
export const FACE_FRAMES = FACE_PROMPTS.length * FRAMES_PER_PROMPT;
const PROMPT_SECONDS = 3;

export function FaceStep({ ctx }: { ctx: FlowCtx }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const [error, setError] = useState("");
  const done = Array.from({ length: FACE_FRAMES }, (_, i) =>
    has(ctx, `face-${i + 1}`),
  ).every(Boolean);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };
  useEffect(() => stop, []);

  const grab = (i: number) => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = Math.min(v.videoWidth, 960);
    c.height = Math.round((c.width / v.videoWidth) * v.videoHeight);
    c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    c.toBlob(
      (blob) =>
        blob &&
        ctx.putCapture(`face-${i + 1}`, {
          kind: "photo",
          blob,
          takenAt: new Date().toISOString(),
        }),
      "image/jpeg",
      0.85,
    );
  };

  const start = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setRunning(true);
      for (let i = 0; i < FACE_PROMPTS.length; i++) {
        setIdx(i);
        for (let f = 0; f < FRAMES_PER_PROMPT; f++) {
          await new Promise((r) =>
            setTimeout(r, (PROMPT_SECONDS * 1000) / FRAMES_PER_PROMPT),
          );
          grab(i * FRAMES_PER_PROMPT + f);
        }
      }
      setRunning(false);
      stop();
    } catch {
      stop();
      setRunning(false);
      setError(
        "We couldn’t open your camera. Allow camera access and try again.",
      );
    }
  };

  return (
    <FlowScreen
      title="Face Verification"
      subtitle="Follow the prompts. We’ll match your face to your ID."
      progress={17}
      onBack={() => {
        stop();
        ctx.back();
      }}
      footer={
        done ? (
          <PrimaryButton onClick={ctx.next}>Continue</PrimaryButton>
        ) : (
          <PrimaryButton onClick={start} disabled={running}>
            {running ? "Checking…" : "Start Liveness Check"}
          </PrimaryButton>
        )
      }
    >
      <div className="relative flex aspect-[690/660] w-full items-center justify-center overflow-hidden rounded-[32px] bg-[#1B1230]">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 h-full w-full -scale-x-100 object-cover ${running ? "opacity-100" : "opacity-0"}`}
        />
        {/* oval guide */}
        <div
          className={`relative z-10 h-[88%] w-[60%] rounded-[999px] border-[5px] ${
            done
              ? "border-[#3DC46B]"
              : running
                ? "border-[#3DC46B]"
                : "border-white/40"
          }`}
        />
        {!running && (
          <div className="absolute z-0 h-[36%] w-[36%] rounded-full bg-white/15" />
        )}
        {(running || done) && (
          <div className="absolute bottom-5 z-20 rounded-full bg-[#6E43A3] px-5 py-3 text-[clamp(13px,3.7vw,16px)] font-semibold text-white">
            {done ? "Face captured" : FACE_PROMPTS[idx]}
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-center gap-2.5">
        {FACE_PROMPTS.map((_, i) => (
          <span
            key={i}
            className={`h-3 w-3 rounded-full ${
              done || i < idx || (running && i === idx)
                ? "bg-[#6E43A3]"
                : "bg-[#DDD8E8]"
            }`}
          />
        ))}
      </div>

      <div className="mt-4">
        {error ? (
          <Note tone="danger" icon={<AlertTriangle size={20} />}>
            {error}
          </Note>
        ) : (
          <Note icon={<Info size={20} />}>
            Good light, no hat or sunglasses. A live person is required each
            time.
          </Note>
        )}
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  4. Vehicle details                                                 */
/* ------------------------------------------------------------------ */

// Categories are the backend's vehicle categories (sedan | suv | bus). The kinds
// come from GET /vehicle-kinds; this list is only used if that call fails.
const KINDS: Record<string, string[]> = {
  Sedan: ["Compact sedan", "Mid-size sedan", "Full-size sedan"],
  SUV: ["Compact SUV", "Mid-size SUV", "Large SUV"],
  Bus: ["Minibus", "Bus"],
};
const kindSlug = (label: string) =>
  label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
const kindLabel = (k: string) =>
  k.replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());

export function DetailsStep({ ctx }: { ctx: FlowCtx }) {
  const { details: d, setDetails } = ctx;
  const set = (patch: Partial<AssessmentDetails>) =>
    setDetails({ ...d, ...patch });
  const kindsQ = useVehicleKinds(d.category);
  const kinds = kindsQ.data?.length
    ? kindsQ.data.map(kindLabel)
    : (KINDS[d.category] ?? []);
  // Keep the chosen kind valid for the category (compare by backend value).
  const kindsKey = kinds.join("|");
  useEffect(() => {
    if (kinds.length && !kinds.some((k) => kindSlug(k) === kindSlug(d.kind)))
      set({ kind: kinds[0] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kindsKey, d.category]);
  const ok =
    d.plateNumber &&
    d.make &&
    d.model &&
    /^\d{4}$/.test(d.year) &&
    d.colour &&
    d.kind &&
    Number(d.seats) > 0;

  return (
    <FlowScreen
      title="Vehicle Details"
      subtitle="Confirm your vehicle. The plate is checked against your photo."
      progress={25}
      onBack={ctx.back}
      footer={
        <PrimaryButton onClick={ctx.next} disabled={!ok}>
          Continue
        </PrimaryButton>
      }
    >
      <div className="space-y-4">
        <TextField
          label="Plate number"
          value={d.plateNumber}
          onChange={(v) => set({ plateNumber: v.toUpperCase() })}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Make"
            value={d.make}
            onChange={(v) => set({ make: v })}
          />
          <TextField
            label="Model"
            value={d.model}
            onChange={(v) => set({ model: v })}
          />
          <TextField
            label="Year"
            value={d.year}
            onChange={(v) => set({ year: v.replace(/\D/g, "").slice(0, 4) })}
            inputMode="numeric"
            maxLength={4}
          />
          <TextField
            label="Colour"
            value={d.colour}
            onChange={(v) => set({ colour: v })}
          />
        </div>
        <SelectField
          label="Category"
          value={d.category}
          options={Object.keys(KINDS)}
          onChange={(v) => set({ category: v, kind: KINDS[v]?.[0] ?? "" })}
        />
        <SelectField
          label="Kind (body type)"
          value={d.kind}
          options={kinds}
          onChange={(v) => set({ kind: v })}
        />
        <TextField
          label="Seats"
          value={d.seats}
          onChange={(v) => set({ seats: v.replace(/\D/g, "").slice(0, 2) })}
          inputMode="numeric"
          maxLength={2}
        />
        <Note icon={<Info size={20} />}>
          Category and kind decide which ride requests you can receive.
        </Note>
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  5. Plates, VIN & odometer                                          */
/* ------------------------------------------------------------------ */

const PLATE_SHOTS = [
  {
    key: "plate-front",
    title: "Front number plate",
    hint: "Tap to open the camera",
  },
  {
    key: "plate-rear",
    title: "Rear number plate",
    hint: "Tap to open the camera",
  },
  { key: "vin", title: "VIN / chassis plate", hint: "Tap to open the camera" },
  {
    key: "odometer",
    title: "Odometer and dashboard",
    hint: "Engine running. Shows mileage and warning lights",
  },
];

export function PlatesStep({ ctx }: { ctx: FlowCtx }) {
  const all = PLATE_SHOTS.every((s) => has(ctx, s.key));
  return (
    <FlowScreen
      title="Plates, VIN & Odometer"
      subtitle="Capture each close-up live with the camera."
      progress={33}
      onBack={ctx.back}
      footer={
        <PrimaryButton onClick={ctx.next} disabled={!all}>
          Continue
        </PrimaryButton>
      }
    >
      <TextField
        label="Plate number (read from photo)"
        value={has(ctx, "plate-front") ? ctx.details.plateNumber : ""}
        placeholder="Read from your front plate photo"
        readOnly
        trailing={
          has(ctx, "plate-front") ? (
            <Chip tone="purple">Checked on submit</Chip>
          ) : undefined
        }
      />
      <div className="mt-3 space-y-3">
        {PLATE_SHOTS.map((s) => (
          <CaptureTile
            key={s.key}
            title={s.title}
            hint={s.hint}
            captured={has(ctx, s.key)}
            capturedLabel={takenLabel(ctx, s.key)}
            onClick={() =>
              ctx.openCapture({
                key: s.key,
                title: s.title,
                hint:
                  s.key === "odometer"
                    ? "Engine running. Show mileage and warning lights"
                    : "Close-up. Keep it sharp and readable",
                icon: <Car size={110} strokeWidth={1.4} />,
              })
            }
          />
        ))}
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  6. Documents                                                       */
/* ------------------------------------------------------------------ */

const DOCS = [
  { key: "doc-ownership", title: "Ownership document" },
  { key: "doc-vehicle-licence", title: "Vehicle licence" },
  { key: "doc-roadworthiness", title: "Road worthiness" },
  {
    key: "doc-drivers-licence",
    title: "Driver's licence (front and back)",
    sides: ["front", "back"],
  },
  { key: "doc-insurance", title: "Insurance" },
];

const docKeys = (d: (typeof DOCS)[number]) =>
  d.sides ? d.sides.map((s) => `${d.key}-${s}`) : [d.key];

export function DocumentsStep({ ctx }: { ctx: FlowCtx }) {
  const all = DOCS.every((d) => docKeys(d).every((k) => has(ctx, k)));

  const capture = (d: (typeof DOCS)[number]) => {
    const keys = docKeys(d);
    const open = (i: number) =>
      ctx.openCapture({
        key: keys[i],
        title: d.sides ? `Driver's licence · ${d.sides[i]}` : d.title,
        hint: "Lay the document flat and fill the frame",
        icon: <FileText size={110} strokeWidth={1.4} />,
        onDone: i + 1 < keys.length ? () => open(i + 1) : undefined,
      });
    open(0);
  };

  return (
    <FlowScreen
      title="Vehicle & Driver Documents"
      subtitle="Capture each document live. Valid documents only."
      progress={40}
      onBack={ctx.back}
      footer={
        <PrimaryButton onClick={ctx.next} disabled={!all}>
          Continue
        </PrimaryButton>
      }
    >
      <div className="divide-y divide-[#E6E8F0] rounded-3xl bg-white px-5 shadow-sm">
        {DOCS.map((d) => {
          const keys = docKeys(d);
          const done = keys.every((k) => has(ctx, k));
          const partial = !done && keys.some((k) => has(ctx, k));
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => capture(d)}
              className="flex items-center w-full gap-4 py-4 text-left"
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                  done
                    ? "bg-[#DCF5E4] text-[#1E9E56]"
                    : "bg-[#F1E8FA] text-[#6E43A3]"
                }`}
              >
                {done ? <Check size={22} /> : <Camera size={22} />}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[clamp(14px,4vw,17px)] text-[#2B2B2B]">
                  {d.title}
                </span>
                <span
                  className={`block text-[clamp(12px,3.4vw,14px)] font-medium ${
                    done ? "text-[#1E9E56]" : "text-[#6E7BA3]"
                  }`}
                >
                  {done
                    ? `Captured · ${clockTime(ctx.captures[keys[keys.length - 1]].takenAt)}`
                    : partial
                      ? "Front captured · tap for back"
                      : "Tap to capture"}
                </span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-[#C7CCD6]" />
            </button>
          );
        })}
      </div>
      <div className="mt-4">
        <Note tone="warn" icon={<AlertTriangle size={20} />}>
          Expired documents fail the assessment automatically. Lay each document
          flat and fill the frame.
        </Note>
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  7 + 8. Exterior / interior photo sets                              */
/* ------------------------------------------------------------------ */

export function ShotsStep({
  ctx,
  kind,
}: {
  ctx: FlowCtx;
  kind: "exterior" | "interior";
}) {
  const ext = kind === "exterior";
  const shots: ShotSpec[] = ext
    ? ctx.session.exteriorShots
    : ctx.session.interiorShots;
  const keyOf = (s: ShotSpec) => `${kind}-${s.key}`;
  const done = shots.filter((s) => has(ctx, keyOf(s))).length;
  const nextShot = shots.find((s) => !has(ctx, keyOf(s)));

  const open = (s: ShotSpec, chain = true) => {
    const i = shots.indexOf(s);
    ctx.openCapture({
      key: keyOf(s),
      title: `${s.label} · ${i + 1} of ${shots.length} ${kind}`,
      hint:
        ext && /tyre/i.test(s.label)
          ? "Close-up of the tyre tread"
          : ext
            ? "Stand 3 m away. Fit the whole car."
            : s.key === "dashboard"
              ? "Engine running, AC on and set to cold"
              : "Keep the area fully in the frame",
      icon: ext ? (
        <CarFront size={120} strokeWidth={1.4} />
      ) : (
        <Armchair size={110} strokeWidth={1.4} />
      ),
      // Chain straight into the next missing shot so the driver doesn't keep tapping.
      onDone: chain
        ? () => {
            const following = shots.find(
              (x) => !has(ctx, keyOf(x)) && shots.indexOf(x) > i,
            );
            if (following) setTimeout(() => open(following), 0);
          }
        : undefined,
    });
  };

  return (
    <FlowScreen
      title={ext ? "Exterior Photos" : "Interior Photos"}
      subtitle={
        ext
          ? `${shots.length} photos, taken live. The server sets the order.`
          : `${shots.length} photos, taken live.`
      }
      progress={ext ? 50 : 58}
      onBack={ctx.back}
      footer={
        nextShot ? (
          <PrimaryButton onClick={() => open(nextShot)}>
            Continue Capturing
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={ctx.next}>Continue</PrimaryButton>
        )
      }
    >
      <ShotChips
        title={ext ? "Exterior shots" : "Interior shots"}
        done={done}
        total={shots.length}
        shots={shots.map((s) => ({ key: s.key, label: s.label }))}
        isDone={(k) => has(ctx, `${kind}-${k}`)}
        onPick={(k) => {
          const s = shots.find((x) => x.key === k);
          if (s) open(s, false);
        }}
      />
      <div className="mt-4">
        {ext ? (
          <Note tone="warn" icon={<AlertTriangle size={20} />}>
            Each shot expires after 2 minutes. If a photo is unclear, the app
            asks you to retake it.
          </Note>
        ) : (
          <Note icon={<Info size={20} />}>
            Dashboard: engine running, AC on and set to cold.
          </Note>
        )}
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  9. Safety kit                                                      */
/* ------------------------------------------------------------------ */

const safetyIcon = (label: string) =>
  /fire/i.test(label) ? (
    <Flame size={22} />
  ) : /triangle/i.test(label) ? (
    <AlertTriangle size={22} />
  ) : (
    <Plus size={22} />
  );

export function SafetyStep({ ctx }: { ctx: FlowCtx }) {
  const captured = has(ctx, "safety-kit");
  return (
    <FlowScreen
      title="Safety Kit"
      subtitle="Take one photo that shows all three items together."
      progress={70}
      onBack={ctx.back}
      footer={
        <PrimaryButton onClick={ctx.next} disabled={!captured}>
          Continue
        </PrimaryButton>
      }
    >
      <CaptureTile
        tall
        title="Safety kit photo"
        hint="Fire extinguisher, warning triangle and first-aid box in one frame"
        captured={captured}
        capturedLabel={takenLabel(ctx, "safety-kit")}
        onClick={() =>
          ctx.openCapture({
            key: "safety-kit",
            title: "Safety kit",
            hint: ctx.session.safetyItems.join(", ") + " in one frame",
            icon: <Shield size={110} strokeWidth={1.4} />,
          })
        }
      />
      <div className="p-5 mt-4 bg-white shadow-sm rounded-3xl">
        <h2 className="text-[clamp(15px,4.2vw,18px)] font-bold text-[#2B2B2B]">
          Items that must be visible
        </h2>
        <ul className="mt-4 space-y-3.5">
          {ctx.session.safetyItems.map((it) => (
            <li key={it} className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FA] text-[#6E43A3]">
                {safetyIcon(it)}
              </span>
              <span className="text-[clamp(14px,4vw,17px)] text-[#2B2B2B]">
                {it}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4">
        <Note icon={<Info size={20} />}>
          The required items follow FRSC requirements and can change without an
          app update.
        </Note>
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  10. Function videos                                                */
/* ------------------------------------------------------------------ */

export function VideosStep({ ctx }: { ctx: FlowCtx }) {
  const clipKey = (k: string) => `video-${k}`;
  const nextClip = VIDEO_CLIPS.find((c) => !has(ctx, clipKey(c.key)));

  const CARDS: Record<string, { icon: ReactNode; text: string }> = {
    "engine-start": {
      icon: <Sun size={22} />,
      text: "Film the dashboard from a cold start. Keep the warning lights in view as they clear.",
    },
    lights: {
      icon: <Zap size={22} />,
      text: "Stand outside the car. Film the headlights on, then the hazard lights on.",
    },
    ac: {
      icon: <Wind size={22} />,
      text: "Hold a hand at the vent with the AC on. Show the AC display.",
    },
  };
  const record = (i: number) => {
    const c = VIDEO_CLIPS[i];
    const walk = c.key === "walk-around";
    ctx.openCapture({
      key: clipKey(c.key),
      mode: "video",
      title: `Video ${i + 1} of ${VIDEO_CLIPS.length} · ${c.title}`,
      hint: "Start at the front plate, read the code aloud, then walk slowly around the car",
      icon: walk ? (
        <CarFront size={110} strokeWidth={1.4} />
      ) : (
        <Video size={110} strokeWidth={1.4} />
      ),
      code: walk ? ctx.session.verifyCode : undefined,
      checkpoints: walk ? ["Front", "Right", "Rear", "Left"] : undefined,
      videoCard: CARDS[c.key],
    });
  };

  return (
    <FlowScreen
      title="Function Videos"
      subtitle="4 short clips. Each is 5 to 30 seconds."
      progress={80}
      onBack={ctx.back}
      footer={
        nextClip ? (
          <PrimaryButton onClick={() => record(VIDEO_CLIPS.indexOf(nextClip))}>
            Record Next Clip
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={ctx.next}>Continue</PrimaryButton>
        )
      }
    >
      <div className="space-y-3">
        {VIDEO_CLIPS.map((c, i) => {
          const cap = ctx.captures[clipKey(c.key)];
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => record(i)}
              className={`flex w-full items-center gap-4 rounded-3xl bg-white p-4 text-left ${
                cap ? "border-2 border-[#3DC46B]" : "shadow-sm"
              }`}
            >
              <span
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                  cap
                    ? "bg-[#DCF5E4] text-[#1E9E56]"
                    : "bg-[#F1E8FA] text-[#6E43A3]"
                }`}
              >
                {cap ? <Check size={26} /> : <Video size={26} />}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[clamp(15px,4.2vw,18px)] font-bold text-[#2B2B2B]">
                  {i + 1}. {c.title}
                </span>
                <span className="mt-0.5 block text-[clamp(12px,3.5vw,15px)] leading-snug text-[#6E7BA3]">
                  {c.hint}
                </span>
              </span>
              {cap?.durationSec !== undefined && (
                <span className="shrink-0 text-[clamp(14px,4vw,17px)] font-semibold text-[#1E9E56]">
                  0:{String(cap.durationSec).padStart(2, "0")}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  11. Fit-for-service declarations                                   */
/* ------------------------------------------------------------------ */

export function DeclarationsStep({ ctx }: { ctx: FlowCtx }) {
  const list = DEFAULT_DECLARATIONS;
  const pages = Math.ceil(list.length / DECLARATIONS_PER_PAGE);
  const [page, setPage] = useState(0);
  const items = list.slice(
    page * DECLARATIONS_PER_PAGE,
    (page + 1) * DECLARATIONS_PER_PAGE,
  );

  const set = (id: string, patch: Partial<DeclarationAnswer>) =>
    ctx.setDeclarations({
      ...ctx.declarations,
      [id]: {
        ...(ctx.declarations[id] ?? { answer: "yes" as const, note: "" }),
        ...patch,
      },
    });

  const pageOk = items.every((d) => {
    const a = ctx.declarations[d.id];
    return a && (a.answer === "yes" || a.note.trim().length >= 3);
  });
  const last = page === pages - 1;

  return (
    <FlowScreen
      title="Fit-for-Service Check"
      subtitle="Answer Yes or No for each statement. Add detail for any No."
      progress={83}
      onBack={() => (page > 0 ? setPage(page - 1) : ctx.back())}
      footer={
        <PrimaryButton
          onClick={() => (last ? ctx.next() : setPage(page + 1))}
          disabled={!pageOk}
        >
          Continue
        </PrimaryButton>
      }
    >
      <div className="divide-y divide-[#E6E8F0] rounded-3xl bg-white px-5 shadow-sm">
        {items.map((d) => {
          const a = ctx.declarations[d.id];
          const no = a?.answer === "no";
          return (
            <div key={d.id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-[clamp(14px,4vw,17px)] leading-snug text-[#2B2B2B]">
                    {d.text}
                  </p>
                  {d.safetyCritical && (
                    <span className="mt-2 inline-block rounded-full bg-[#FCE4E4] px-3 py-1 text-[clamp(11px,3.1vw,13px)] font-medium text-[#E8542F]">
                      Safety-critical
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 rounded-xl bg-[#F3F3F3] p-1">
                  {(["yes", "no"] as const).map((v) => {
                    const on = a?.answer === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => set(d.id, { answer: v })}
                        className={`rounded-lg px-4 py-2 text-[clamp(13px,3.7vw,16px)] font-semibold ${
                          on
                            ? v === "yes"
                              ? "bg-[#3DC46B] text-white"
                              : "bg-[#F2603F] text-white"
                            : "text-[#6E7BA3]"
                        }`}
                      >
                        {v === "yes" ? "Yes" : "No"}
                      </button>
                    );
                  })}
                </div>
              </div>
              {no && (
                <textarea
                  value={a.note}
                  onChange={(e) => set(d.id, { note: e.target.value })}
                  placeholder="Describe the problem (required for a No)"
                  rows={2}
                  className={`mt-3 w-full resize-none rounded-xl border bg-white px-3 py-2.5 text-[clamp(13px,3.7vw,16px)] outline-none placeholder:text-[#B3B8C8] ${
                    a.note.trim().length >= 3
                      ? "border-[#E6E8F0]"
                      : "border-[#F2603F]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4">
        <Note tone="warn" icon={<AlertTriangle size={20} />}>
          {page < pages - 1
            ? "A “No” on a safety-critical item fails the assessment."
            : "Your answers are checked against your live photos and videos."}
        </Note>
      </div>
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  12. Damage map                                                     */
/* ------------------------------------------------------------------ */

export function DamageStep({ ctx }: { ctx: FlowCtx }) {
  const { damage, setDamage } = ctx;
  const [sel, setSel] = useState<string | null>(null);
  const panel = DAMAGE_PANELS.find((p) => p.key === sel);
  const entry = sel ? damage.items[sel] : undefined;
  const photoKey = sel ? `damage-${sel}` : "";
  const keys = Object.keys(damage.items);
  const complete = (k: string) =>
    !!damage.items[k]?.type &&
    !!damage.items[k]?.severity &&
    has(ctx, `damage-${k}`);
  const ok = damage.none || (keys.length > 0 && keys.every(complete));

  const upd = (patch: Partial<DamageEntry>) =>
    sel &&
    setDamage({
      ...damage,
      none: false,
      items: {
        ...damage.items,
        [sel]: {
          ...(damage.items[sel] ?? { type: "", severity: "Minor" }),
          ...patch,
        },
      },
    });

  return (
    <FlowScreen
      title="Mark Any Damage"
      subtitle="Tap the damaged panel, then describe and photograph it."
      progress={92}
      onBack={ctx.back}
      footer={
        <PrimaryButton onClick={ctx.next} disabled={!ok}>
          Continue
        </PrimaryButton>
      }
    >
      <div className="p-5 bg-white shadow-sm rounded-3xl">
        <div className="flex items-center justify-between">
          <span className="text-[clamp(13px,3.7vw,16px)] text-[#6E7BA3]">
            Top view
          </span>
          <label className="flex cursor-pointer items-center gap-2.5 text-[clamp(14px,4vw,17px)] font-semibold text-[#2B2B2B]">
            <input
              type="checkbox"
              className="sr-only"
              checked={damage.none}
              onChange={(e) => {
                setSel(null);
                setDamage({
                  none: e.target.checked,
                  items: e.target.checked ? {} : damage.items,
                });
              }}
            />
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-md border-2 ${
                damage.none
                  ? "border-[#6E43A3] bg-[#6E43A3] text-white"
                  : "border-[#CFCBE0] bg-white"
              }`}
            >
              {damage.none && <Check size={16} strokeWidth={3} />}
            </span>
            No damage
          </label>
        </div>

        <div
          className={`relative mx-auto mt-3 h-[clamp(220px,38dvh,300px)] w-[clamp(120px,32vw,150px)] ${damage.none ? "opacity-40" : ""}`}
        >
          {[
            "left-0 top-[16%]",
            "left-0 bottom-[10%]",
            "right-0 top-[16%]",
            "right-0 bottom-[10%]",
          ].map((c) => (
            <span
              key={c}
              className={`absolute h-[18%] w-[11%] rounded-md bg-[#4A3F5F] ${c}`}
            />
          ))}
          <div className="absolute inset-x-[8%] inset-y-0 rounded-[999px] border-2 border-[#6E43A3] bg-[#ECE6F4]" />
          <div className="absolute inset-x-[22%] top-[28%] h-[40%] rounded-2xl bg-white" />
          {DAMAGE_PANELS.map((p) => {
            const marked = !!damage.items[p.key];
            return (
              <button
                key={p.key}
                type="button"
                disabled={damage.none}
                aria-label={p.label}
                onClick={() => setSel(p.key)}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                className={`absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  marked ? "bg-[#F2603F]" : "bg-[#C7CCDB]"
                } ${sel === p.key ? "ring-4 ring-[#6E43A3]/40" : ""}`}
              />
            );
          })}
        </div>
      </div>

      {panel && !damage.none && (
        <div className="p-5 mt-4 bg-white shadow-sm rounded-3xl">
          <div className="flex items-center justify-between">
            <h2 className="text-[clamp(16px,4.6vw,19px)] font-bold text-[#2B2B2B]">
              {panel.label}
            </h2>
            {entry && (
              <button
                type="button"
                onClick={() => {
                  const { [panel.key]: _gone, ...rest } = damage.items;
                  setDamage({ ...damage, items: rest });
                  setSel(null);
                }}
                className="text-[13px] font-semibold text-[#E8542F]"
              >
                Remove
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {DAMAGE_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => upd({ type: t })}
                className={`rounded-xl px-4 py-2 text-[clamp(13px,3.7vw,16px)] font-medium ${
                  entry?.type === t
                    ? "bg-[#6E43A3] text-white"
                    : "bg-[#F3F3F3] text-[#6E7BA3]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 mt-4">
            <span className="text-[clamp(13px,3.7vw,16px)] text-[#6E7BA3]">
              Severity
            </span>
            <div className="flex flex-1 rounded-xl bg-[#F3F3F3] p-1">
              {DAMAGE_SEVERITIES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => upd({ severity: v })}
                  className={`flex-1 rounded-lg py-2 text-[clamp(12px,3.5vw,15px)] font-semibold ${
                    (entry?.severity ?? "Minor") === v
                      ? "bg-[#3DC46B] text-white"
                      : "text-[#6E7BA3]"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!entry) upd({});
              ctx.openCapture({
                key: photoKey,
                title: `Damage · ${panel.label}`,
                hint: "Close-up of the damage",
                icon: <Camera size={110} strokeWidth={1.4} />,
              });
            }}
            className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed py-3.5 text-[clamp(14px,4vw,17px)] font-semibold ${
              has(ctx, photoKey)
                ? "border-[#3DC46B] text-[#1E9E56]"
                : "border-[#CFCBE0] text-[#6E43A3]"
            }`}
          >
            {has(ctx, photoKey) ? <Check size={20} /> : <Camera size={20} />}
            {has(ctx, photoKey)
              ? "Damage photo captured · retake"
              : "Capture damage photo (1 of 1)"}
          </button>
        </div>
      )}
    </FlowScreen>
  );
}

/* ------------------------------------------------------------------ */
/*  13. Review & submit                                                */
/* ------------------------------------------------------------------ */

export function SubmitStep({
  ctx,
  submitting,
  error,
  onSubmit,
}: {
  ctx: FlowCtx;
  submitting: boolean;
  error: string;
  onSubmit: () => void;
}) {
  const ext = ctx.session.exteriorShots;
  const int = ctx.session.interiorShots;
  const nDocs = DOCS.filter((d) => docKeys(d).every((k) => has(ctx, k))).length;
  const nShots =
    ext.filter((s) => has(ctx, `exterior-${s.key}`)).length +
    int.filter((s) => has(ctx, `interior-${s.key}`)).length;
  const nVideos = VIDEO_CLIPS.filter((c) => has(ctx, `video-${c.key}`)).length;
  const nDecl = DEFAULT_DECLARATIONS.filter(
    (d) => ctx.declarations[d.id],
  ).length;
  const damageKeys = Object.keys(ctx.damage.items);
  const damageOk =
    ctx.damage.none ||
    (damageKeys.length > 0 && damageKeys.every((k) => has(ctx, `damage-${k}`)));

  const rows: { label: string; value: string; ok: boolean; step: string }[] = [
    {
      label: "Identity (NIN + ID)",
      value: "Captured",
      ok: has(ctx, "id-document"),
      step: "id",
    },
    {
      label: "Face verification",
      value: "Captured",
      ok: has(ctx, `face-${FACE_FRAMES}`),
      step: "face",
    },
    {
      label: "Plate & VIN",
      value: ctx.details.plateNumber,
      ok: PLATE_SHOTS.every((s) => has(ctx, s.key)),
      step: "plates",
    },
    {
      label: "Documents",
      value: `${nDocs} of ${DOCS.length}`,
      ok: nDocs === DOCS.length,
      step: "documents",
    },
    {
      label: "Declarations",
      value: `${nDecl} of ${DEFAULT_DECLARATIONS.length} answered`,
      ok: nDecl === DEFAULT_DECLARATIONS.length,
      step: "declarations",
    },
    {
      label: "Damage map",
      value: ctx.damage.none
        ? "No damage marked"
        : `${damageKeys.length} marked`,
      ok: damageOk,
      step: "damage",
    },
    {
      label: "Safety kit",
      value: has(ctx, "safety-kit") ? "1 photo" : "Missing",
      ok: has(ctx, "safety-kit"),
      step: "safety",
    },
    {
      label: "Photos",
      value: `${nShots} of ${ext.length + int.length}`,
      ok: nShots === ext.length + int.length,
      step: "exterior",
    },
    {
      label: "Function videos",
      value: `${nVideos} of ${VIDEO_CLIPS.length}`,
      ok: nVideos === VIDEO_CLIPS.length,
      step: "videos",
    },
  ];
  const all = rows.every((r) => r.ok);
  const started = new Date(ctx.session.startedAt);
  const stamp = `${formatDate(started)}, ${clockTime(started.toISOString())}`;

  return (
    <FlowScreen
      title="Review & Submit"
      subtitle="Everything was captured live. You can edit any step before submitting."
      progress={100}
      onBack={ctx.back}
      footer={
        <PrimaryButton onClick={onSubmit} loading={submitting} disabled={!all}>
          Submit Assessment
        </PrimaryButton>
      }
    >
      <div className="divide-y divide-[#E6E8F0] rounded-3xl bg-white px-5 shadow-sm">
        {rows.map((r) => (
          <button
            key={r.label}
            type="button"
            onClick={() => ctx.goTo(r.step)}
            className="flex w-full items-center gap-3.5 py-4 text-left"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${r.ok ? "bg-[#3DC46B]" : "bg-[#F2603F]"}`}
            >
              {r.ok ? <Check size={20} /> : <AlertTriangle size={18} />}
            </span>
            <span className="min-w-0 flex-1 text-[clamp(14px,4.2vw,18px)] text-[#2B2B2B]">
              {r.label}
            </span>
            <span className="max-w-[40%] truncate text-right text-[clamp(12px,3.5vw,15px)] text-[#6E7BA3]">
              {r.value}
            </span>
            <ChevronRight size={18} className="shrink-0 text-[#C7CCD6]" />
          </button>
        ))}
      </div>
      {error && (
        <div className="mt-4">
          <Note tone="danger" icon={<AlertTriangle size={20} />}>
            {error}
          </Note>
        </div>
      )}
      <div className="mt-4">
        <Note icon={<Shield size={20} />}>
          Captured live on {stamp}. Submitting confirms everything is genuine
          and belongs to you.
        </Note>
      </div>
    </FlowScreen>
  );
}
