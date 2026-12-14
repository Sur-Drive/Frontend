import { useMemo } from "react";
import { useDriverVehicle } from "./useAccountVehicle";
import {
  applyDevOverride,
  applyResultOverride,
  deriveAssessment,
  parseAssessmentResult,
} from "../lib/assessment";

/**
 * Assessment status + result for the signed-in driver.
 *
 * TODO(backend): no assessment API exists yet, so nothing is read from the
 * server. Status stays "none" and the result stays "processing" until the
 * endpoints are released; use ?assessment=... / ?result=... (dev only) to
 * preview every state. When the API is ready, pass the real data into
 * deriveAssessment / parseAssessmentResult below.
 */
export function useVehicleAssessment() {
  const q = useDriverVehicle(); // existing GET /ride-drivers/vehicle (plate, model, docs)
  const assessment = useMemo(() => applyDevOverride(deriveAssessment(undefined)), []);
  return { ...q, vehicle: q.data, assessment };
}

export function useAssessmentResult() {
  const result = useMemo(() => applyResultOverride(parseAssessmentResult(undefined)), []);
  return { result, refetch: () => {} };
}
