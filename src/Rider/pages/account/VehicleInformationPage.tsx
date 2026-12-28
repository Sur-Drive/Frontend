import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import DocumentUpdatePage from "./DocumentUpdatePage";
import { useVehicleAssessment } from "../../hooks/useAssessment";
import { buildDocuments, type DocStatus } from "../../lib/vehicleDocs";
import type { AssessmentStatus, AssessmentView } from "../../lib/assessment";
import vehicleCar from "../../../assets/vehicle-car.png";

export type { DocStatus, VehicleDocument } from "../../lib/vehicleDocs";

function statusBadgeClasses(status: DocStatus) {
  switch (status) {
    case "expiring":
    case "expired":
      return "bg-[#FCE4E4] text-[#E8542F]";
    case "warning":
    case "pending":
    case "missing":
      return "bg-[#FDF1DC] text-[#B4700F]";
    case "ok":
    case "verified":
    case "on-file":
      return "bg-[#DCF5E4] text-[#1E9E56]";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

/** Look of the assessment card + banner for each status. */
const TONE: Record<
  AssessmentStatus,
  { card: string; bar: string; chip: string; chipText: string; strong: string }
> = {
  valid: {
    card: "bg-[#F1E8FA]",
    bar: "bg-[#6E43A3]",
    chip: "bg-[#DCF5E4] text-[#1E9E56]",
    chipText: "Valid",
    strong: "text-[#6E43A3]",
  },
  due_soon: {
    card: "bg-[#FEF6E7] border border-[#F2DDA8]",
    bar: "bg-[#DDAE3C]",
    chip: "bg-[#FDF1DC] text-[#B4700F]",
    chipText: "Due soon",
    strong: "text-[#B4700F]",
  },
  none: {
    card: "bg-[#FEF6E7] border border-[#F2DDA8]",
    bar: "bg-[#DDAE3C]",
    chip: "bg-[#FDF1DC] text-[#B4700F]",
    chipText: "Required",
    strong: "text-[#B4700F]",
  },
  expired: {
    card: "bg-[#FDECEA] border border-[#F6C9C2]",
    bar: "bg-[#E8542F]",
    chip: "bg-[#FCE4E4] text-[#E8542F]",
    chipText: "Expired",
    strong: "text-[#E8542F]",
  },
};

function bannerText(a: AssessmentView): string | null {
  switch (a.status) {
    case "due_soon":
      return `Your vehicle assessment expires in ${a.daysLeft} day${a.daysLeft === 1 ? "" : "s"}. Re-assess now to keep receiving trips.`;
    case "none":
      return "You have 30 days to complete your first vehicle assessment. After that you can’t go online.";
    case "expired":
      return "Your vehicle assessment has expired. Complete a new one to go online again.";
    default:
      return null;
  }
}

function AssessmentCard({ a }: { a: AssessmentView }) {
  const t = TONE[a.status];
  const unassessed = a.status === "none";
  return (
    <div className={`rounded-3xl p-[clamp(14px,4vw,20px)] ${t.card}`}>
      <div className="flex items-center gap-[clamp(10px,3vw,16px)]">
        <div
          className={`flex h-[clamp(46px,12.5vw,56px)] w-[clamp(46px,12.5vw,56px)] shrink-0 items-center justify-center rounded-2xl text-[clamp(22px,6.2vw,28px)] font-bold ${
            unassessed ? "bg-[#E4E2EE] text-[#6E7BA3]" : "bg-[#6E43A3] text-white"
          }`}
        >
          {unassessed ? "?" : (a.grade ?? "–")}
        </div>
        <div className="min-w-0 flex-1">
          <p className="whitespace-nowrap text-[clamp(15px,4.4vw,19px)] font-bold leading-tight text-[#2B2B2B]">
            Vehicle Assessment
          </p>
          <p className="mt-0.5 text-[clamp(12px,3.6vw,15px)] text-[#6E7BA3]">
            {unassessed
              ? "Not assessed yet"
              : `Grade ${a.grade ?? "–"}${a.tier ? ` · ${a.tier}` : ""}`}
          </p>
        </div>
        <span
          className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[clamp(11px,3.2vw,14px)] font-semibold ${t.chip}`}
        >
          {t.chipText}
        </span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
        <div
          className={`h-full rounded-full ${t.bar}`}
          style={{ width: `${Math.max(4, a.used * 100)}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 whitespace-nowrap text-[clamp(10.5px,3vw,13px)]">
        <span className="text-[#6E7BA3]">{a.assessedLabel}</span>
        <span className={`text-right font-bold ${t.strong}`}>{a.expiresLabel}</span>
      </div>
    </div>
  );
}

export default function VehicleInformationPage({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const { vehicle, record, assessment, isLoading, isError, error, refetch } = useVehicleAssessment();
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const documents = useMemo(() => buildDocuments(vehicle), [vehicle]);
  const vehicleName =
    vehicle?.vehicleModel ||
    [record?.vehicleMake, record?.vehicleModel].filter(Boolean).join(" ") ||
    "Vehicle";
  const plate = vehicle?.plateNumber || "";
  const activeDoc = documents.find((d) => d.key === activeKey) || null;

  if (activeDoc) {
    return (
      <DocumentUpdatePage
        document={activeDoc}
        vehicleName={vehicleName}
        onBack={() => setActiveKey(null)}
        onSubmitted={() => setActiveKey(null)}
      />
    );
  }

  const assessed = assessment.status !== "none";
  const banner = bannerText(assessment);
  // A submitted / failed / physical-check assessment opens its result screen
  // instead of starting a new one.
  const apiStatus = String(record?.status ?? "").toUpperCase();
  const hasResult = ["SUBMITTED", "FAILED", "PHYSICAL_REQUIRED", "REVIEW_REQUIRED"].includes(apiStatus);
  const showCta = assessment.status !== "valid" || hasResult;
  const ctaLabel =
    apiStatus === "FAILED"
      ? "View Result & Retake"
      : apiStatus === "PHYSICAL_REQUIRED"
        ? "View Physical Assessment"
        : hasResult
          ? "View Assessment Status"
          : assessment.status === "due_soon"
            ? "Start Re-assessment"
            : "Start Assessment";
  const chevron = "h-[clamp(16px,2.4dvh,20px)] w-[clamp(16px,2.4dvh,20px)]";
  const bannerTone =
    assessment.status === "expired"
      ? "bg-[#FCE4E4] text-[#C2411F]"
      : "bg-[#FEF1DC] text-[#B4700F]";

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-white font-outfit">
      <div className="min-h-0 flex-1 overflow-y-auto px-[clamp(16px,5vw,24px)] pb-[clamp(24px,5dvh,40px)] pt-[clamp(10px,2.4dvh,18px)]">
        <div className="mx-auto w-full max-w-xl">
          {/* header */}
          <div className="relative flex items-center justify-center">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="absolute left-0 flex h-[clamp(36px,9vw,46px)] w-[clamp(36px,9vw,46px)] items-center justify-center rounded-full bg-white shadow-md"
            >
              <ChevronLeft className="h-[52%] w-[52%] text-[#1F2937]" />
            </button>
            <h1 className="px-[clamp(40px,12vw,56px)] text-center text-[clamp(17px,5vw,22px)] font-bold leading-tight text-[#2B2B2B]">
              Vehicle Information
            </h1>
          </div>

          {isError && (
            <div className="mt-4 rounded-2xl bg-[#FCE4E4] px-4 py-3 text-[clamp(12px,3.3vw,14px)] text-[#E8542F]">
              {(error as Error)?.message || "Could not load vehicle information."}{" "}
              <button type="button" onClick={() => refetch()} className="font-semibold underline">
                Retry
              </button>
            </div>
          )}

          {/* status banner */}
          {banner && (
            <div
              className={`mt-[clamp(12px,2.6dvh,20px)] flex items-start gap-3 rounded-2xl px-4 py-3.5 text-[clamp(13px,3.7vw,16px)] font-medium leading-snug ${bannerTone}`}
            >
              <Clock className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{banner}</span>
            </div>
          )}

          {/* vehicle photo + name (only once the vehicle has been assessed) */}
          {assessed && (
            <>
              <div className="mt-[clamp(8px,2dvh,16px)] flex items-center justify-center">
                <img
                  src={vehicleCar}
                  alt={vehicleName}
                  className="h-[clamp(110px,24dvh,200px)] w-full max-w-[min(100%,340px)] object-contain"
                />
              </div>

              {assessment.status === "valid" && (
                <div className="flex items-start justify-between gap-3 rounded-3xl border border-gray-100 p-[clamp(14px,4vw,20px)] shadow-sm">
                  <div className="min-w-0">
                    <h2 className="break-words text-[clamp(19px,5.8vw,26px)] font-bold leading-tight text-[#2E1065]">
                      {isLoading ? "Loading…" : vehicleName}
                    </h2>
                    <p className="mt-1 text-[clamp(12px,3.6vw,16px)] text-[#6E7BA3]">{plate}</p>
                  </div>
                  {vehicle?.category && (
                    <span className="shrink-0 whitespace-nowrap rounded-xl bg-[#F1E8FA] px-3 py-2 text-[clamp(11px,3.3vw,14px)] font-medium text-[#6E43A3]">
                      {vehicle.category}
                    </span>
                  )}
                </div>
              )}
            </>
          )}

          <div className="mt-[clamp(12px,2.6dvh,20px)]">
            <AssessmentCard a={assessment} />
          </div>

          {/* none: explain what the assessment decides */}
          {assessment.status === "none" && (
            <div className="mt-3 flex items-start gap-3 rounded-2xl bg-[#F1E8FA] px-4 py-3.5 text-[clamp(13px,3.7vw,16px)] font-medium leading-snug text-[#4A1A7F]">
              <span className="mt-0.5">ⓘ</span>
              <span>Your category and body type will be confirmed in the assessment.</span>
            </div>
          )}

          {/* documents */}
          {assessed && (
            <div className="mt-[clamp(12px,2.6dvh,20px)] divide-y divide-[#E6E8F0] rounded-3xl bg-white px-[clamp(14px,4vw,20px)] shadow-sm">
              {documents.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setActiveKey(d.key)}
                  className="flex w-full items-center justify-between gap-3 py-[clamp(14px,2.6dvh,20px)] text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[clamp(15px,4.4vw,19px)] leading-snug text-[#2B2B2B]">
                      {d.label}
                    </p>
                    <p className="mt-0.5 text-[clamp(12px,3.5vw,15px)] text-[#6E7BA3]">{d.expiresLabel}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-[clamp(12px,3.4vw,14px)] font-semibold ${statusBadgeClasses(
                        d.status,
                      )}`}
                    >
                      {d.badgeText}
                    </span>
                    <ChevronRight className={`${chevron} text-[#6E7BA3]`} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCta && (
        <div className="shrink-0 px-[clamp(16px,5vw,24px)] pb-[clamp(16px,3.5dvh,28px)] pt-2">
          <button
            type="button"
            onClick={() => navigate(hasResult ? "/driver/assessment/result" : "/driver/assessment")}
            className="h-14 w-full rounded-2xl bg-[#6E43A3] text-[clamp(16px,4.6vw,19px)] font-semibold text-white shadow-lg shadow-[#6E43A3]/30 transition active:scale-[0.99]"
          >
            {ctaLabel}
          </button>
        </div>
      )}
    </div>
  );
}
