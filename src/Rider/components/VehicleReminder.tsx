import { useNavigate } from "react-router-dom";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { useAssessmentRecord } from "../hooks/useAssessment";

export default function VehicleReminder() {
  const navigate = useNavigate();
  const { data, isSuccess, error } = useAssessmentRecord();

  // A 404 means the driver has not started an assessment yet.
  const notStarted = (error as { status?: number } | null)?.status === 404;
  if (!isSuccess && !notStarted) return null;

  const status = String((data as any)?.status ?? "").toLowerCase();
  if (status === "passed" || status === "approved") return null;

  const submitted = status === "submitted";

  return (
    <button
      type="button"
      onClick={() =>
        navigate(submitted ? "/driver/assessment/result" : "/driver/assessment")
      }
      className="absolute inset-x-4 top-[calc(env(safe-area-inset-top,0px)+72px)] z-30 flex items-center gap-3 rounded-2xl bg-[#FFF4E5] p-3 text-left shadow-md"
    >
      <TriangleAlert size={20} className="shrink-0 text-[#B54708]" />
      <span className="flex-1">
        <span className="block text-sm font-bold text-[#7A2E0E]">
          {submitted
            ? "Vehicle details under review"
            : "Complete your Vehicle Information"}
        </span>
        <span className="block text-xs text-[#93370D]">
          {submitted
            ? "Tap to check the status."
            : "You can't go online until your vehicle is approved."}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-[#B54708]" />
    </button>
  );
}
