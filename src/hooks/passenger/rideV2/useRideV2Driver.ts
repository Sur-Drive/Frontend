import { useMemo } from "react";

import type {
  PassengerRideResponse,
} from "../../../api/passenger/rides";

import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  useRideDriverDetails,
} from "../useRideDriverDetails";

import type {
  RideDriver,
} from "../../../pages/Passenger/RideV2/rideV2.types";

export function useRideV2Driver(
  rideId: string | null,
  backendRide: PassengerRideResponse | null,
) {
  const { ride } = usePassengerRide();

  const {
    driver: passengerDriver,
    loading,
    error,
  } = useRideDriverDetails(
    rideId,
    backendRide,
    ride.driver,
  );

  const driver = useMemo<RideDriver | null>(
    () => {
      if (
        !passengerDriver ||
        !backendRide?.driverId ||
        passengerDriver.id !==
          backendRide.driverId
      ) {
        return null;
      }

      return {
        id: passengerDriver.id,

        name: passengerDriver.firstName,

        avatar:
          passengerDriver.photo ||
          undefined,

        rating:
          passengerDriver.rating,

        completedRides:
          passengerDriver.totalTrips,

        vehicle: {
          name: [
            passengerDriver.vehicle.make,
            passengerDriver.vehicle.model,
          ]
            .filter(Boolean)
            .join(" "),

          color:
            passengerDriver.vehicle.color,

          plateNumber:
            passengerDriver.vehicle.plateNumber,

          grade: null,

          checkedAt: null,
        },
      };
    },
    [
      passengerDriver,
      backendRide?.driverId,
    ],
  );

  return {
    driver,

    // Original passenger driver interface.
    // Used by existing shared components.
    passengerDriver,

    loading,
    error,
  };
}