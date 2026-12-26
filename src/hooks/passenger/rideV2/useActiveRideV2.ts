import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import { toast } from "sonner";

import {
  passengerRideApi,
  type PassengerRideResponse,
} from "../../../api/passenger/rides";

import {
  rideV2Api,
} from "../../../api/passenger/rideV2.api";

import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  useRideV2,
} from "../../../pages/Passenger/RideV2/RideV2Context";

import {
  RIDE_V2_BASE,
  formatMoney,
} from "../../../pages/Passenger/RideV2/rideV2.config";

import {
  getStoredActiveRide,
  getStoredActiveRideId,
  storeActiveRide,
  clearActiveRide,
} from "../../../utils/passengerActiveRide";

import {
  useRideSocket,
} from "../useRideSocket";

export type ActiveRideV2Response =
  PassengerRideResponse & {
    systemPrice?: number;
    effectivePrice?: number;
    riderOfferPrice?: number | null;
    driverCounterPrice?: number | null;
    counterExpiresAt?: string | null;
    counterExpired?: boolean | null;
    pricingMode?: string;
    priceAgreement?: string;

    matchConfirmation?: {
      confirmedAt: string | null;
      confirmedByRider: boolean | null;
      mismatchReason: string | null;
    };
  };

const POLL_INTERVAL = 5000;

const CANCELLABLE_STATUSES = new Set([
  "requested",
  "searching",
  "driver_assigned",
  "driver_en_route",
  "driver_arrived",
]);

function validPrice(
  value: unknown,
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
  );
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to update your ride. Please try again.";
}

export function hasActiveCounter(
  ride: ActiveRideV2Response | null,
) {
  if (!ride) return false;

  if (
    !validPrice(ride.driverCounterPrice) ||
    ride.counterExpired === true
  ) {
    return false;
  }

  if (!ride.counterExpiresAt) {
    return false;
  }

  const expiresAt = Date.parse(
    ride.counterExpiresAt,
  );

  return (
    Number.isFinite(expiresAt) &&
    expiresAt > Date.now()
  );
}

export function useActiveRideV2() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    ride,
    setRideId,
    setRideStatus,
    setEstimatedFare,
    resetRide,
  } = usePassengerRide();

  const {
    booking,
    updateBooking,
    resetBooking,
  } = useRideV2();

  const rideId =
    booking.rideId ??
    ride.rideId ??
    getStoredActiveRideId();

  const [backendRide, setBackendRide] =
    useState<ActiveRideV2Response | null>(
      () => {
        const stored = getStoredActiveRide();

        return stored?.id === rideId
          ? stored
          : null;
      },
    );

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [cancelOpen, setCancelOpen] =
    useState(false);

  const mountedRef = useRef(false);
  const pollingRef = useRef(false);
  const mutationRef = useRef(false);
  const revisionRef = useRef(0);

  const latestRef =
    useRef<ActiveRideV2Response | null>(
      backendRide,
    );

  const pathnameRef = useRef(
    location.pathname,
  );

  pathnameRef.current = location.pathname;

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const goTo = useCallback(
    (path: string) => {
      if (pathnameRef.current === path) {
        return;
      }

      navigate(path, {
        replace: true,
      });
    },
    [navigate],
  );

  const finishRide = useCallback(() => {
    clearActiveRide();
    resetBooking();
    resetRide();

    goTo("/passenger/home");
  }, [
    resetBooking,
    resetRide,
    goTo,
  ]);

  const applyRide = useCallback(
    (response: ActiveRideV2Response) => {
      if (
        !mountedRef.current ||
        response.id !== rideId
      ) {
        return;
      }

      latestRef.current = response;

      setBackendRide(response);
      setLoading(false);
      setError("");

      if (response.status === "cancelled") {
        setCancelOpen(false);

        finishRide();

        return;
      }

      storeActiveRide(response);

      setRideId(response.id);

      const systemPrice =
        validPrice(response.systemPrice)
          ? response.systemPrice
          : response.estimatedFare;

      if (validPrice(systemPrice)) {
        setEstimatedFare(systemPrice);
      }

      updateBooking({
        rideId: response.id,
        backendStatus: response.status,

        ...(validPrice(systemPrice)
          ? { systemPrice }
          : {}),

        ...(validPrice(response.riderOfferPrice)
          ? {
              offerPrice:
                response.riderOfferPrice,
            }
          : {}),

        counterPrice:
          response.driverCounterPrice ?? 0,

        ...(typeof response.matchConfirmation
          ?.confirmedByRider === "boolean"
          ? {
              vehicleMatched:
                response.matchConfirmation
                  .confirmedByRider,
            }
          : {}),
      });

      switch (response.status) {
        case "requested":
        case "searching": {
          setRideStatus("searching");

          if (hasActiveCounter(response)) {
            updateBooking({
              status: "counter-offer",
            });

            goTo(
              `${RIDE_V2_BASE}/counter-offer`,
            );

            return;
          }

          // Do not interrupt the rider while
          // editing a new offer.
          if (
            pathnameRef.current ===
            `${RIDE_V2_BASE}/make-offer`
          ) {
            return;
          }

          const isOffer =
            response.pricingMode ===
            "rider_offer";

          updateBooking({
            status: isOffer
              ? "offer-pending"
              : "searching",
          });

          // Preserve the NextDriver screen
          // while matching continues.
          if (
            pathnameRef.current ===
            `${RIDE_V2_BASE}/next-driver`
          ) {
            return;
          }

          goTo(
            `${RIDE_V2_BASE}/${
              isOffer
                ? "offer-waiting"
                : "searching"
            }`,
          );

          return;
        }

        case "no_drivers_found":
          setCancelOpen(false);

          goTo(
            `${RIDE_V2_BASE}/searching`,
          );

          return;

        case "driver_assigned":
          setCancelOpen(false);
          setRideStatus("driver-assigned");

          updateBooking({
            status: "assigned",

            ...(validPrice(
              response.effectivePrice,
            )
              ? {
                  agreedPrice:
                    response.effectivePrice,
                }
              : {}),
          });

          goTo(
            `${RIDE_V2_BASE}/driver-assigned`,
          );

          return;

        case "driver_en_route":
          setRideStatus("driver-en-route");

          updateBooking({
            status: "en-route",
          });

          goTo(
            `${RIDE_V2_BASE}/driver-en-route`,
          );

          return;

        case "driver_arrived":
          setRideStatus("driver-arrived");

          updateBooking({
            status: "arrived",
          });

          if (
            pathnameRef.current !==
              `${RIDE_V2_BASE}/verify` &&
            pathnameRef.current !==
              `${RIDE_V2_BASE}/emergency`
          ) {
            goTo(
              `${RIDE_V2_BASE}/driver-arrived`,
            );
          }

          return;

        case "ride_started":
        case "ride_in_progress":
          setRideStatus("in-progress");

          updateBooking({
            status: "in-trip",
          });

          goTo(
            `${RIDE_V2_BASE}/active-trip`,
          );

          return;

        case "ride_completed":
        case "payment_pending":
          updateBooking({
            status: "completed",
          });

          goTo(
            `${RIDE_V2_BASE}/completed`,
          );

          return;

        case "paid":
        case "closed":
          updateBooking({
            status: "completed",
          });

          if (
            pathnameRef.current !==
            `${RIDE_V2_BASE}/rate-driver`
          ) {
            goTo(
              `${RIDE_V2_BASE}/completed`,
            );
          }

          return;

        default:
          // Unknown backend status:
          // preserve the ride and do not
          // fabricate a lifecycle transition.
          return;
      }
    },
    [
      rideId,
      finishRide,
      goTo,
      setRideId,
      setRideStatus,
      setEstimatedFare,
      updateBooking,
    ],
  );

  const refresh = useCallback(async () => {
    if (
      !rideId ||
      pollingRef.current ||
      mutationRef.current
    ) {
      return;
    }

    pollingRef.current = true;

    const revision = revisionRef.current;

    try {
      const response =
        await passengerRideApi.getRide(
          rideId,
        );

      if (
        mountedRef.current &&
        revision === revisionRef.current &&
        !mutationRef.current
      ) {
        applyRide(response);
      }
    } catch (error) {
      if (mountedRef.current) {
        setError(getErrorMessage(error));
      }
    } finally {
      pollingRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [rideId, applyRide]);

  const handleSocketUpdate = useCallback(
    (response: PassengerRideResponse) => {
      if (mutationRef.current) return;

      revisionRef.current += 1;

      applyRide(response);
    },
    [applyRide],
  );

  // Retain your existing authentication source.
  const token = localStorage.getItem(
    "passenger_access_token",
  );

  const {
    connected,
    socketError,
  } = useRideSocket({
    rideId,
    token,
    onRideUpdate: handleSocketUpdate,
    enabled: Boolean(rideId && token),
  });

  useEffect(() => {
    if (!rideId) {
      setLoading(false);
      return;
    }

    void refresh();
  }, [rideId, refresh]);

  // useEffect(() => {
  //   if (!rideId || connected) return;

  //   const timer = window.setInterval(
  //     () => {
  //       void refresh();
  //     },
  //     POLL_INTERVAL,
  //   );

  //   return () =>
  //     window.clearInterval(timer);
  // }, [
  //   rideId,
  //   connected,
  //   refresh,
  // ]);

  useEffect(() => {
  if (!rideId) return;

  const negotiating =
    !backendRide ||
    backendRide.status === "requested" ||
    backendRide.status === "searching";

  const interval =
    negotiating || !connected
      ? 5000
      : 15000;

  const timer = window.setInterval(
    () => {
      void refresh();
    },
    interval,
  );

  return () => {
    window.clearInterval(timer);
  };
}, [
  rideId,
  connected,
  backendRide?.status,
  refresh,
]);

  async function mutate(
    action: (id: string) => Promise<unknown>,
  ) {
    if (
      !rideId ||
      mutationRef.current
    ) {
      return null;
    }

    mutationRef.current = true;
    revisionRef.current += 1;

    setBusy(true);
    setError("");

    try {
      await action(rideId);

      const latest =
        await passengerRideApi.getRide(
          rideId,
        );

      applyRide(latest);

      return latest;
    } catch (error) {
      const message = getErrorMessage(error);

      setError(message);
      toast.error(message);

      return null;
    } finally {
      mutationRef.current = false;

      if (mountedRef.current) {
        setBusy(false);
        void refresh();
      }
    }
  }

  const acceptCounter = () =>
    mutate((id) =>
      rideV2Api.acceptCounter(id),
    );

  const rejectCounter = () =>
    mutate((id) =>
      rideV2Api.rejectCounter(id),
    );

  const makeNewOffer = (
    amount: number,
  ) => {
    if (!validPrice(amount)) {
      toast.error(
        "Enter a valid offer amount.",
      );

      return Promise.resolve(null);
    }

    return mutate((id) =>
      rideV2Api.makeNewOffer(
        id,
        amount,
      ),
    );
  };

  const confirmCancel = async (
    reason: string,
    _comment?: string,
  ) => {
    if (
      !rideId ||
      mutationRef.current
    ) {
      return;
    }

    mutationRef.current = true;
    revisionRef.current += 1;

    setBusy(true);

    try {
      const latest =
        await passengerRideApi.getRide(
          rideId,
        );

      if (
        !CANCELLABLE_STATUSES.has(
          latest.status,
        )
      ) {
        setCancelOpen(false);

        applyRide(latest);

        toast.info(
          "Your ride status has changed.",
        );

        return;
      }

      const response =
        await passengerRideApi.cancelRide(
          rideId,
          reason,
        );

      if (
        response.status !== "cancelled"
      ) {
        applyRide(response);

        toast.error(
          "Cancellation was not confirmed.",
        );

        return;
      }

      setCancelOpen(false);

      toast.success(
        response.cancellationFee > 0
          ? `Ride cancelled. Fee: ${formatMoney(
              response.cancellationFee,
            )}`
          : "Ride cancelled successfully.",
      );

      applyRide(response);
    } catch (error) {
      toast.error(
        getErrorMessage(error),
      );
    } finally {
      mutationRef.current = false;

      if (mountedRef.current) {
        setBusy(false);
        void refresh();
      }
    }
  };

  return {
    rideId,
    backendRide,

    loading,
    busy,
    error,

    connected,
    socketError,

    noDriversFound:
      backendRide?.status ===
      "no_drivers_found",

    cancelOpen,

    openCancel: () => {
      if (!busy && rideId) {
        setCancelOpen(true);
      }
    },

    closeCancel: () => {
      if (!busy) {
        setCancelOpen(false);
      }
    },

    confirmCancel,

    acceptCounter,
    rejectCounter,
    makeNewOffer,

    mutate,
    refresh,
    finishRide,
  };
}