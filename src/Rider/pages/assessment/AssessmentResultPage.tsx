import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Check, Clock, Info, MapPin, RefreshCw, TriangleAlert, User, X } from "lucide-react";
import { FlowScreen, Note, OutlineButton, PrimaryButton } from "../../components/assessment/ui";
import { useAssessmentResult, useReschedulePhysical, useRetakeAssessment } from "../../hooks/useAssessment";
import { formatDate, type AssessmentResult } from "../../lib/assessment";

/**
 * Outcome of a submitted assessment (route: /driver/assessment/result).
 * Reads GET /assessment/current (polls while the automatic checks run).
 * Dev preview: ?result=processing|passed|failed|physical|approved
 */

function Shell({
  tone,
  icon,
  title,
  subtitle,
  children,
  footer,
  top = false,
}: {
  tone: "purple" | "green" | "red";
  icon: ReactNode;
  title: string;
  subtitle: string;
  children?: ReactNode;
  footer: ReactNode;
  top?: boolean;
}) {
  const ring = { purple: "bg-[#F1E8FA]", green: "bg-[#DCF9DF]", red: "bg-[#FCE4E4]" }[tone];
  const dot = { purple: "bg-[#6E43A3]", green: "bg-[#3DC46B]", red: "bg-[#F2603F]" }[tone];
  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#F7F7F7] px-[clamp(16px,5vw,24px)] pb-[clamp(16px,3.5dvh,28px)] font-outfit">
      <div className="min-h-0 flex-1 overflow-y-auto pt-[clamp(40px,10dvh,100px)] text-center">
        <span className={`mx-auto flex h-[clamp(110px,28vw,140px)] w-[clamp(110px,28vw,140px)] items-center justify-center rounded-full ${ring}`}>
          <span className={`flex h-[66%] w-[66%] items-center justify-center rounded-full text-white ${dot}`}>{icon}</span>
        </span>
        <h1 className="mt-6 text-[clamp(22px,6.4vw,28px)] font-bold text-[#2B2B2B]">{title}</h1>
        <p className="mx-auto mt-2 max-w-[330px] text-[clamp(14px,4vw,17px)] leading-snug text-[#6E7BA3]">{subtitle}</p>
        <div className={`mt-8 text-left ${top ? "" : ""}`}>{children}</div>
      </div>
      <div className="space-y-3 pt-3">{footer}</div>
    </div>
  );
}

const STEPS = ["Verifying identity and liveness", "Checking document validity", "Analysing photos and video", "Calculating your grade"];

function Processing({ r }: { r: AssessmentResult }) {
  const navigate = useNavigate();
  // Use the backend's stage when it reports one; otherwise advance on a timer.
  const [tick, setTick] = useState(2);
  useEffect(() => {
    if (r.stage !== undefined) return;
    const id = window.setInterval(() => setTick((t) => Math.min(t + 1, 3)), 6000);
    return () => window.clearInterval(id);
  }, [r.stage]);
  const stage = r.stage ?? tick;
  return (
    <Shell
      tone="purple"
      icon={<RefreshCw className="h-1/2 w-1/2 animate-spin [animation-duration:3s]" />}
      title="Checking your vehicle"
      subtitle="This usually takes a few minutes. We’ll notify you when it’s done."
      footer={<OutlineButton onClick={() => navigate("/driver/home")}>Back to Home</OutlineButton>}
    >
      <div className="space-y-4 rounded-3xl bg-white p-5 shadow-sm">
        {STEPS.map((t, i) => (
          <div key={t} className="flex items-center gap-3.5">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                i < stage ? "bg-[#3DC46B] text-white" : i === stage ? "border-2 border-[#6E43A3] bg-[#F1E8FA] text-[#6E43A3]" : "bg-[#F3F3F3]"
              }`}
            >
              {i < stage ? <Check size={18} /> : i === stage ? <RefreshCw size={16} className="animate-spin" /> : null}
            </span>
            <span className={`text-[clamp(14px,4.2vw,18px)] ${i <= stage ? "font-bold text-[#2B2B2B]" : "text-[#B3B3B3]"}`}>{t}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Passed({ r }: { r: AssessmentResult }) {
  const navigate = useNavigate();
  return (
    <Shell
      tone="green"
      icon={<Check className="h-1/2 w-1/2" strokeWidth={3} />}
      title="Assessment passed"
      subtitle="Your vehicle is approved for SurDrive trips."
      footer={
        <>
          <OutlineButton onClick={() => navigate("/driver/account")}>View Assessment Report</OutlineButton>
          <PrimaryButton onClick={() => navigate("/driver/home")}>Go Online</PrimaryButton>
        </>
      }
    >
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6E43A3] text-[34px] font-bold text-white">{r.grade ?? "–"}</span>
          <div>
            <p className="text-[clamp(20px,5.8vw,26px)] font-bold text-[#2B2B2B]">Grade {r.grade ?? "–"}</p>
            <p className="text-[clamp(14px,4vw,17px)] text-[#6E7BA3]">{r.tier}</p>
          </div>
        </div>
        <div className="mt-4 space-y-3 border-t border-[#E6E8F0] pt-4 text-[clamp(14px,4vw,17px)]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-3 text-[#6E7BA3]"><CalendarDays size={20} className="text-[#6E43A3]" />Valid until</span>
            <b>{r.expiresOn ? formatDate(r.expiresOn) : "–"}</b>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-3 text-[#6E7BA3]"><Clock size={20} className="text-[#6E43A3]" />Next assessment</span>
            <b>In 3 months</b>
          </div>
        </div>
      </div>
      <div className="mt-6"><Note icon={<Info size={20} />}>We’ll remind you 14 days before it expires. An expired vehicle can’t go online.</Note></div>
    </Shell>
  );
}

function Approved({ r }: { r: AssessmentResult }) {
  const navigate = useNavigate();
  return (
    <Shell
      tone="green"
      icon={<Check className="h-1/2 w-1/2" strokeWidth={3} />}
      title="You’re approved"
      subtitle="Your vehicle passed, so your account was approved automatically."
      footer={<PrimaryButton onClick={() => navigate("/driver/home")}>Go to Home</PrimaryButton>}
    >
      <div className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6E43A3] text-[30px] font-bold text-white">{r.grade ?? "–"}</span>
        <div>
          <p className="text-[clamp(17px,5vw,21px)] font-bold text-[#2B2B2B]">Grade {r.grade ?? "–"} · {r.tier}</p>
          <p className="text-[clamp(13px,3.7vw,16px)] text-[#6E7BA3]">Valid until {r.expiresOn ? formatDate(r.expiresOn) : "–"}</p>
        </div>
      </div>
      <div className="mt-8"><Note icon={<Info size={20} />}>Our onboarding review team will vet you within 3 months. You can start taking trips now.</Note></div>
    </Shell>
  );
}

function Failed({ r }: { r: AssessmentResult }) {
  const navigate = useNavigate();
  const retake = useRetakeAssessment();
  const [error, setError] = useState("");
  // POST /assessment/retake resets it to IN_PROGRESS, then the flow starts again.
  const onRetake = async () => {
    setError("");
    try {
      await retake.mutateAsync();
      navigate("/driver/assessment");
    } catch (e: any) {
      setError(e?.message ?? "Couldn't restart the assessment. Please try again.");
    }
  };
  return (
    <Shell
      tone="red"
      icon={<X className="h-1/2 w-1/2" strokeWidth={3} />}
      title="Assessment not passed"
      subtitle="Fix the issues below, then retake the assessment."
      footer={
        <>
          <OutlineButton onClick={() => navigate("/driver/account")}>Contact Support</OutlineButton>
          <PrimaryButton onClick={onRetake} loading={retake.isPending}>Fix &amp; Retake</PrimaryButton>
        </>
      }
    >
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-[clamp(15px,4.2vw,18px)] font-bold text-[#2B2B2B]">Why it failed</h2>
        <div className="mt-4 space-y-4">
          {(r.reasons.length ? r.reasons : [{ title: "We couldn’t verify your vehicle", action: "Retake the assessment" }]).map((x) => (
            <div key={x.title} className="flex items-start gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCE4E4] text-[#F2603F]"><X size={18} /></span>
              <div>
                <p className="text-[clamp(14px,4.2vw,18px)] font-bold text-[#2B2B2B]">{x.title}</p>
                {x.action && <p className="text-[clamp(12px,3.6vw,15px)] text-[#6E7BA3]">{x.action}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {error && <div className="mt-4"><Note tone="danger" icon={<TriangleAlert size={20} />}>{error}</Note></div>}
      <div className="mt-6"><Note tone="warn" icon={<TriangleAlert size={20} />}>Your vehicle can’t go online until it passes.</Note></div>
    </Shell>
  );
}

function Physical({ r }: { r: AssessmentResult }) {
  const navigate = useNavigate();
  // PATCH /assessment/physical/reschedule records a new proposed date.
  // TODO(backend): there is no "confirm appointment" endpoint yet, so Confirm stays local.
  const [confirmed, setConfirmed] = useState(false);
  const [requested, setRequested] = useState(false);
  const [asking, setAsking] = useState(false);
  const [date, setDate] = useState("");
  const [why, setWhy] = useState("");
  const [error, setError] = useState("");
  const reschedule = useReschedulePhysical();
  const sendReschedule = async () => {
    setError("");
    try {
      await reschedule.mutateAsync({
        proposedDate: new Date(date).toISOString(),
        ...(why.trim() ? { reason: why.trim() } : {}),
      });
      setRequested(true);
      setAsking(false);
    } catch (e: any) {
      setError(e?.message ?? "Couldn't send your request. Please try again.");
    }
  };
  const p = r.physical ?? {};
  const done = confirmed || p.confirmed;
  const rows = [
    { icon: <CalendarDays size={22} />, k: "When", v: p.when },
    { icon: <MapPin size={22} />, k: "Where", v: p.where },
    { icon: <User size={22} />, k: "Who", v: p.who },
  ];
  return (
    <FlowScreen
      title="Physical Assessment Required"
      subtitle="Our onboarding review team needs to check your vehicle in person."
      onBack={() => navigate("/driver/home")}
      footer={
        <div className="space-y-3">
          {asking ? (
            <PrimaryButton onClick={sendReschedule} loading={reschedule.isPending} disabled={!date}>Send Request</PrimaryButton>
          ) : (
            <OutlineButton onClick={() => !requested && setAsking(true)}>{requested ? "Request sent" : "Request to Reschedule"}</OutlineButton>
          )}
          <PrimaryButton onClick={() => setConfirmed(true)} disabled={done}>
            {done ? "Appointment confirmed" : "Confirm Appointment"}
          </PrimaryButton>
        </div>
      }
    >
      <div className="rounded-3xl bg-white p-5 shadow-sm space-y-4">
        {rows.map((x) => (
          <div key={x.k} className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F1E8FA] text-[#6E43A3]">{x.icon}</span>
            <div>
              <p className="text-[clamp(12px,3.5vw,15px)] text-[#6E7BA3]">{x.k}</p>
              <p className="text-[clamp(14px,4.2vw,18px)] font-bold leading-snug text-[#2B2B2B]">{x.v ?? "To be confirmed"}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
        <p className="text-[clamp(12px,3.5vw,15px)] text-[#6E7BA3]">Reason</p>
        <p className="mt-1 text-[clamp(14px,4vw,17px)] leading-snug text-[#2B2B2B]">{p.reason ?? "Raised by the onboarding review team."}</p>
      </div>
      {asking && (
        <div className="mt-4 space-y-3 rounded-3xl bg-white p-5 shadow-sm">
          <label className="block">
            <span className="text-[clamp(12px,3.5vw,15px)] text-[#6E7BA3]">Proposed date and time</span>
            <input
              type="datetime-local"
              value={date}
              min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E6E8F0] px-3 py-3 text-[clamp(14px,4vw,17px)] text-[#2B2B2B]"
            />
          </label>
          <label className="block">
            <span className="text-[clamp(12px,3.5vw,15px)] text-[#6E7BA3]">Reason (optional)</span>
            <input
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E6E8F0] px-3 py-3 text-[clamp(14px,4vw,17px)] text-[#2B2B2B]"
            />
          </label>
        </div>
      )}
      {error && <div className="mt-4"><Note tone="danger" icon={<TriangleAlert size={20} />}>{error}</Note></div>}
      {requested && <div className="mt-4"><Note icon={<Info size={20} />}>Your new date was sent. The review team will confirm it.</Note></div>}
      <div className="mt-4"><Note tone="warn" icon={<TriangleAlert size={20} />}>You can’t go online until the physical assessment is completed. Bring your vehicle documents and ID.</Note></div>
    </FlowScreen>
  );
}

export default function AssessmentResultPage() {
  const { result } = useAssessmentResult();

  switch (result.state) {
    case "passed": return <Passed r={result} />;
    case "approved": return <Approved r={result} />;
    case "failed": return <Failed r={result} />;
    case "physical": return <Physical r={result} />;
    default: return <Processing r={result} />;
  }
}
