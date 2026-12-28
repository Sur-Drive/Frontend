import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  passengerRideApi,
} from "../../../api/passenger/rides";

type PickupDetails = Awaited<
  ReturnType<
    typeof passengerRideApi.getPickupDetails
  >
>;

export function useRidePickupDetails(
  rideId: string | null,
  enabled: boolean,
) {
  const [details, setDetails] =
    useState<PickupDetails | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [regenerating, setRegenerating] =
    useState(false);

  const [error, setError] =
    useState("");

  const requestRef = useRef(0);

  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    if (
      !rideId ||
      !enabled ||
      busyRef.current
    ) {
      return;
    }

    const requestId = ++requestRef.current;

    setLoading(true);
    setError("");

    try {
      const response =
        await passengerRideApi.getPickupDetails(
          rideId,
        );

      if (
        requestId === requestRef.current
      ) {
        setDetails(response);
      }
    } catch (error) {
      if (
        requestId === requestRef.current
      ) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to retrieve pickup code.",
        );
      }
    } finally {
      if (
        requestId === requestRef.current
      ) {
        setLoading(false);
      }
    }
  }, [rideId, enabled]);

  useEffect(() => {
    setDetails(null);
    setLoading(false);
    setError("");

    void refresh();

    return () => {
      requestRef.current += 1;
    };
  }, [refresh]);

  const regenerate = useCallback(
    async () => {
      if (
        !rideId ||
        !enabled ||
        busyRef.current
      ) {
        return;
      }

      busyRef.current = true;

      const requestId =
        ++requestRef.current;

      setRegenerating(true);
      setLoading(false);
      setError("");

      try {
        const response =
          await passengerRideApi.regeneratePickupCode(
            rideId,
          );

        if (
          requestId === requestRef.current
        ) {
          setDetails(response);
        }
      } catch (error) {
        if (
          requestId === requestRef.current
        ) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to regenerate pickup code.",
          );
        }
      } finally {
        busyRef.current = false;

        setRegenerating(false);
      }
    },
    [rideId, enabled],
  );

  return {
    details,
    loading,
    regenerating,
    error,
    refresh,
    regenerate,
  };
}