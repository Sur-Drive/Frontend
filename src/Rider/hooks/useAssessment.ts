import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDriverVehicle } from "./useAccountVehicle";
import {
  assessmentKey,
  getCurrentAssessment,
  getVehicleKinds,
  postAssessmentConsent,
  reschedulePhysicalAssessment,
  retakeAssessment,
  submitAssessment,
} from "../api/assessment";
import { applyDevOverride, applyResultOverride, assessmentFromApi, resultFromApi } from "../lib/assessment";

/**
 * Current vehicle assessment (GET /assessment/current) for the signed-in
 * driver, plus the vehicle itself (GET /ride-drivers/vehicle) for the plate,
 * model and documents. Keeps polling while the automatic checks run.
 */
export function useAssessmentRecord() {
  return useQuery({
    queryKey: assessmentKey,
    queryFn: getCurrentAssessment,
    retry: false,
    refetchInterval: (q) => (String((q.state.data as any)?.status).toUpperCase() === "SUBMITTED" ? 5000 : false),
  });
}

export function useVehicleAssessment() {
  const vehicleQ = useDriverVehicle();
  const recordQ = useAssessmentRecord();
  const assessment = useMemo(
    () => applyDevOverride(assessmentFromApi(recordQ.data)),
    [recordQ.data],
  );
  return {
    vehicle: vehicleQ.data,
    record: recordQ.data,
    assessment,
    isLoading: vehicleQ.isLoading || recordQ.isLoading,
    isError: vehicleQ.isError || recordQ.isError,
    error: (vehicleQ.error ?? recordQ.error) as Error | null,
    /** true once /assessment/current has answered (safe to enforce the gate) */
    isSuccess: recordQ.isSuccess,
    refetch: () => {
      vehicleQ.refetch();
      return recordQ.refetch();
    },
  };
}

export function useAssessmentResult() {
  const q = useAssessmentRecord();
  const result = useMemo(() => applyResultOverride(resultFromApi(q.data)), [q.data]);
  return { result, refetch: q.refetch, isLoading: q.isLoading, isError: q.isError, error: q.error as Error | null };
}

const useRefresh = () => {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: assessmentKey });
};

export function useAssessmentConsent() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: postAssessmentConsent, onSuccess: refresh });
}

export function useSubmitAssessment() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: submitAssessment, onSuccess: refresh });
}

export function useRetakeAssessment() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: retakeAssessment, onSuccess: refresh });
}

export function useReschedulePhysical() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: reschedulePhysicalAssessment, onSuccess: refresh });
}

/** GET /vehicle-kinds, tolerant of the response shape (array of strings / objects, or { data: [...] }). */
export function useVehicleKinds(category: string) {
  return useQuery({
    queryKey: ["vehicle-kinds", category],
    queryFn: async () => {
      const raw: any = await getVehicleKinds(category.toLowerCase());
      const list: any[] = Array.isArray(raw) ? raw : (raw?.data ?? raw?.kinds ?? raw?.items ?? []);
      return list
        .map((k) => (typeof k === "string" ? k : (k?.key ?? k?.value ?? k?.kind ?? k?.slug ?? k?.id ?? k?.name)))
        .filter((k): k is string => typeof k === "string" && !!k);
    },
    retry: false,
    staleTime: 10 * 60_000,
  });
}
