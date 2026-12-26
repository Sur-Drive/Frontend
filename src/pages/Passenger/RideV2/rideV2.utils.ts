import type {
  RideLocation,
  PassengerRideState,
} from "../../../types/passengerRide";

import type {
  RidePoint,
  EstimateRidePayload,
} from "../../../api/passenger/rideV2.api";

import type {
  RideV2State,
  ServiceTier,
} from "./rideV2.types";

export function toRidePoint(
  location: RideLocation | null,
): RidePoint {
  const coordinates = location?.coordinates;

  if (
    !coordinates ||
    !Number.isFinite(coordinates.lat) ||
    !Number.isFinite(coordinates.lng) ||
    Math.abs(coordinates.lat) > 90 ||
    Math.abs(coordinates.lng) > 180
  ) {
    throw new Error(
      "Please select a valid ride location.",
    );
  }

  const address = location?.address?.trim();

  return {
    lat: coordinates.lat,
    lng: coordinates.lng,
    ...(address ? { address } : {}),
  };
}

export function buildEstimatePayload(
  ride: PassengerRideState,
  booking: RideV2State,
  serviceTier: ServiceTier,
): EstimateRidePayload {
  if (!booking.vehicleKind) {
    throw new Error(
      "Please select a vehicle kind.",
    );
  }

  return {
    pickup: toRidePoint(ride.pickup),
    dropoff: toRidePoint(ride.destination),

    category: booking.category,

    vehicleKind:
      booking.vehicleKind.kindKey,

    serviceTier,
  };
}

export function getEstimateKey(
  ride: PassengerRideState,
  booking: RideV2State,
): string {
  return JSON.stringify({
    pickup: ride.pickup?.coordinates,
    dropoff: ride.destination?.coordinates,

    stops: ride.stops.map(
      (stop) => stop.coordinates,
    ),

    category: booking.category,
    kind: booking.vehicleKind?.kindKey,
    requiresXl: booking.extraLarge,
  });
}