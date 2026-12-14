import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import LiveCapture from "../../components/assessment/LiveCapture";
import { FlowScreen, Note, PrimaryButton } from "../../components/assessment/ui";
import { VEHICLE_BASICS_KEY } from "../VehicleBasicsPage";
import { useDriverVehicle } from "../../hooks/useAccountVehicle";
import {
  localSession,
  type AssessmentDetails,
  type AssessmentIdentity,
  type AssessmentSession,
  type Capture,
  type DamageEntry,
  type DeclarationAnswer,
} from "../../lib/assessment";
import {
  ConsentStep,
  DetailsStep,
  DocumentsStep,
  DeclarationsStep,
  DamageStep,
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
  const [identity, setIdentity] = useState<AssessmentIdentity>({ mode: "nin", number: "" });
  const [details, setDetails] = useState<AssessmentDetails>(EMPTY_DETAILS);
  const [captures, setCaptures] = useState<Record<string, Capture>>({});
  const [declarations, setDeclarations] = useState<Record<string, DeclarationAnswer>>({});
  const [damage, setDamage] = useState<{ none: boolean; items: Record<string, DamageEntry> }>({ none: false, items: {} });
  const [active, setActive] = useState<CaptureConfig | null>(null);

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
        goTo: (st: string) => ORDER.includes(st as Step) && setStep(st as Step),
        next: goNext,
        back: goBack,
      },
    [session, identity, details, captures, declarations, damage, goNext, goBack],
  );

  const begin = () => {
    // TODO(backend): start a real session here once the assessment API exists.
    setSession(localSession());
    setExpired(false);
    setStep("id");
  };

  const restart = () => {
    setCaptures({});
    setDeclarations({});
    setDamage({ none: false, items: {} });
    setSession(null);
    setActive(null);
    setExpired(false);
    setStep("consent");
  };

  const doSubmit = () => {
    // TODO(backend): upload `captures`, `identity`, `details`, `declarations`
    // and `damage` here once the assessment API exists. Nothing is sent yet.
    navigate("/driver/assessment/result", { replace: true });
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
    return <ConsentStep onBack={() => navigate(-1)} onStart={begin} starting={false} />;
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
        <SubmitStep ctx={ctx} submitting={false} error="" onSubmit={doSubmit} />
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
            const done = active.onDone;
            setActive(null);
            done?.();
          }}
        />
      )}
    </>
  );
}
