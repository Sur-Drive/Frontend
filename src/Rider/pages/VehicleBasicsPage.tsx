import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { FlowScreen, Note, PrimaryButton, TextField } from "../components/assessment/ui";

/**
 * Onboarding "Vehicle Information" (route: /register/vehicle-information).
 *
 * New design: only three text fields. Photos and documents are no longer
 * uploaded here; they are captured live in the vehicle assessment that
 * follows. The values are carried to the assessment in sessionStorage.
 *
 * TODO(backend): the old onboarding PATCH /ride-drivers/vehicle still demands
 * the 3 document files, so this page does not call it. Once the backend
 * accepts text-only vehicle info (or an assessment-based onboarding step),
 * send these values from here.
 */
export const VEHICLE_BASICS_KEY = "onboardingVehicleBasics";

export default function VehicleBasicsPage() {
  const navigate = useNavigate();
  const [plate, setPlate] = useState("");
  const [model, setModel] = useState("");
  const [licence, setLicence] = useState("");
  const ok = plate.trim().length >= 5 && model.trim().length >= 2 && licence.trim().length >= 6;

  const next = () => {
    try {
      sessionStorage.setItem(
        VEHICLE_BASICS_KEY,
        JSON.stringify({ plateNumber: plate.trim().toUpperCase(), vehicleModel: model.trim(), licenceNumber: licence.trim().toUpperCase() }),
      );
    } catch {
      /* storage can be unavailable; the assessment form lets them re-enter it */
    }
    navigate("/driver/assessment");
  };

  return (
    <FlowScreen
      title="Vehicle Information"
      subtitle="Enter your details. Photos and documents are captured live in the assessment."
      progress={60}
      onBack={() => navigate(-1)}
      footer={<PrimaryButton onClick={next} disabled={!ok}>Continue to Assessment</PrimaryButton>}
    >
      <div className="space-y-4">
        <TextField label="Plate number" value={plate} onChange={(v) => setPlate(v.toUpperCase())} placeholder="LAG-001-AB" />
        <TextField label="Make and model" value={model} onChange={setModel} placeholder="Toyota Corolla" />
        <TextField label="Driver’s licence number" value={licence} onChange={(v) => setLicence(v.toUpperCase())} placeholder="ABC123456789" />
        <Note icon={<Shield size={20} />}>You must pass the vehicle assessment before your account is approved.</Note>
      </div>
    </FlowScreen>
  );
}
