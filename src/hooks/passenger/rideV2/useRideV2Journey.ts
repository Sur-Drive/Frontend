import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  useDriverJourney,
  type JourneyPhase,
} from "../useDriverJourney";

import type {
  PassengerRideResponse,
} from "../../../api/passenger/rides";

interface UseRideV2JourneyOptions {
  rideId: string | null;

  backendRide:
    PassengerRideResponse | null;

  token: string | null;

  phase: JourneyPhase;
}

export function useRideV2Journey({
  rideId,
  backendRide,
  token,
  phase,
}: UseRideV2JourneyOptions) {
  const { ride } = usePassengerRide();

  const target =
    phase === "in-trip"
      ? ride.destination?.coordinates
      : ride.pickup?.coordinates;

  const journey = useDriverJourney({
    rideId,

    driverId:
      backendRide?.driverId ?? null,

    token,

    destination: target ?? null,

    phase,
  });

  const etaLabel =
    journey.trackingStatus === "live" &&
    journey.etaMinutes !== null
      ? `${Math.max(
          0,
          Math.ceil(journey.etaMinutes),
        )} min`
      : undefined;

  const distanceLabel =
    journey.trackingStatus === "live" &&
    journey.distanceKm !== null
      ? `${journey.distanceKm.toFixed(1)} km`
      : undefined;

  return {
    ...journey,

    etaLabel,
    distanceLabel,

    mapCenter:
      journey.car ??
      target ??
      undefined,

    hasLiveLocation:
      journey.gpsReady &&
      journey.trackingStatus === "live",
  };
}