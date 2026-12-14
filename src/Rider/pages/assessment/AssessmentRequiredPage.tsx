import { useNavigate } from "react-router-dom";
import { Info, TriangleAlert } from "lucide-react";
import { OutlineButton, PrimaryButton } from "../../components/assessment/ui";
import { useVehicleAssessment } from "../../hooks/useAssessment";
import { formatDate } from "../../lib/assessment";

/**
 * Shown instead of going online when the vehicle assessment has expired
 * (route: /driver/assessment-required). A trip already in progress is not cut
 * off; the driver just can't take new ones.
 */
export default function AssessmentRequiredPage() {
  const navigate = useNavigate();
  const { assessment } = useVehicleAssessment();
  const expiredOn = assessment.expiresOn ? formatDate(assessment.expiresOn) : null;

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-white px-[clamp(16px,5vw,24px)] pb-[clamp(16px,3.5dvh,28px)] font-outfit">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <span className="flex h-[clamp(120px,30vw,150px)] w-[clamp(120px,30vw,150px)] items-center justify-center rounded-full bg-[#FCE4E4]">
          <span className="flex h-[66%] w-[66%] items-center justify-center rounded-full bg-[#F2603F] text-white">
            <TriangleAlert className="h-1/2 w-1/2" strokeWidth={2} />
          </span>
        </span>

        <h1 className="mt-8 text-[clamp(22px,6.4vw,28px)] font-bold text-[#2B2B2B]">
          Vehicle assessment required
        </h1>
        <p className="mt-3 max-w-[340px] text-[clamp(14px,4vw,17px)] leading-snug text-[#6E7BA3]">
          {expiredOn ? `Your vehicle assessment expired on ${expiredOn}, so you can’t go online.` : "Your vehicle assessment has expired, so you can’t go online."}{" "}
          Complete a new assessment to receive trips again.
        </p>

        <div className="mt-10 flex w-full items-center gap-3 rounded-2xl bg-[#F1E8FA] px-4 py-3.5 text-left text-[clamp(13px,3.7vw,16px)] font-medium text-[#4A1A7F]">
          <Info size={20} className="shrink-0" />
          A trip already in progress will finish first.
        </div>
      </div>

      <div className="space-y-3">
        <OutlineButton onClick={() => navigate("/driver/account")}>Contact Support</OutlineButton>
        <PrimaryButton onClick={() => navigate("/driver/assessment")}>Start Assessment</PrimaryButton>
      </div>
    </div>
  );
}
