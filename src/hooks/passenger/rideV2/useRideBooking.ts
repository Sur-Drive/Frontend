import {
  useRef,
  useState,
} from "react";

import {
  rideV2Api,
  type BookRidePayload,
} from "../../../api/passenger/rideV2.api";

import {
  passengerRideApi,
} from "../../../api/passenger/rides";

import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  useRideV2,
} from "../../../pages/Passenger/RideV2/RideV2Context";

import {
  buildEstimatePayload,
  getEstimateKey,
  toRidePoint,
} from "../../../pages/Passenger/RideV2/rideV2.utils";

import {
  getStoredActiveRideId,
  storeActiveRide,
} from "../../../utils/passengerActiveRide";

type BookingOptions =
  | {
      pricingMode: "system";
    }
  | {
      pricingMode: "rider_offer";
      riderOfferPrice: number;
    };

export function useRideBooking() {
  const {
    ride,
    setRideId,
    setRideStatus,
    setEstimatedFare,
    setTripInfo,
  } = usePassengerRide();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  const submittingRef = useRef(false);

  const createdRideIdRef =
    useRef<string | null>(null);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  async function bookRide(
    options: BookingOptions,
  ) {
    if (submittingRef.current) {
      return null;
    }

    setError("");

    const existingRideId =
      createdRideIdRef.current ??
      booking.rideId ??
      ride.rideId ??
      getStoredActiveRideId();

    if (existingRideId) {
      setError(
        "You already have a ride request. Please check your active ride before requesting another.",
      );

      return null;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      /* =========================================
         VALIDATE BOOKING
      ========================================= */

      if (
        !booking.vehicleKind ||
        !booking.tier ||
        !Number.isFinite(booking.systemPrice) ||
        booking.systemPrice <= 0
      ) {
        throw new Error(
          "Please complete your vehicle selection.",
        );
      }

      const currentEstimateKey =
        getEstimateKey(ride, booking);

      if (
        booking.tier.estimateKey !==
        currentEstimateKey
      ) {
        throw new Error(
          "Your trip details have changed. Please calculate your fare again.",
        );
      }

      if (ride.stops.length > 0) {
        throw new Error(
          "Multi-stop fare estimation is not yet available.",
        );
      }

      if (
        options.pricingMode === "rider_offer" &&
        (
          !Number.isFinite(
            options.riderOfferPrice,
          ) ||
          options.riderOfferPrice <= 0
        )
      ) {
        throw new Error(
          "Please enter a valid offer amount.",
        );
      }

      /* =========================================
         BUILD REQUEST
      ========================================= */

      const payload: BookRidePayload = {
        ...buildEstimatePayload(
          ride,
          booking,
          booking.tier.id,
        ),

        stops: ride.stops.map(toRidePoint),

        requiresXl: booking.extraLarge,

        paymentMethod:
          booking.paymentMethod,

        ...options,
      };

      /* =========================================
         CREATE RIDE
      ========================================= */

      const response =
        await rideV2Api.book(payload);

      // Backend returns `id`, not `rideId`.

      if (
        typeof response.id !== "string" ||
        !response.id.trim()
      ) {
        throw new Error(
          "The booking response could not be confirmed. Check your active rides before trying again.",
        );
      }

      const rideId = response.id;

      // Immediately prevent duplicate submissions.

      createdRideIdRef.current = rideId;

      setRideId(rideId);

      const backendStatus =
        typeof response.status === "string"
          ? response.status.toLowerCase()
          : null;

      const systemPrice =
        Number.isFinite(response.systemPrice)
          ? response.systemPrice
          : booking.systemPrice;

      /* =========================================
         UPDATE SHARED PASSENGER CONTEXT
      ========================================= */

      if (backendStatus === "searching") {
        setRideStatus("searching");
      }

      const estimatedFare =
        Number.isFinite(response.estimatedFare)
          ? response.estimatedFare
          : systemPrice;

      setEstimatedFare(estimatedFare);

      const distance =
        Number.isFinite(
          response.estimatedDistanceKm,
        )
          ? `${response.estimatedDistanceKm.toFixed(2)} km`
          : null;

      const duration =
        Number.isFinite(
          response.estimatedDurationMin,
        )
          ? `${response.estimatedDurationMin} min`
          : null;

      setTripInfo(distance, duration);

      /* =========================================
         UPDATE RIDE V2 CONTEXT
      ========================================= */

      updateBooking({
        rideId,

        backendStatus,

        status:
          backendStatus === "searching"
            ? "searching"
            : "requested",

        pricingMode:
          options.pricingMode,

        systemPrice,

        offerPrice:
          options.pricingMode === "rider_offer"
            ? (
                response.riderOfferPrice ??
                options.riderOfferPrice
              )
            : systemPrice,

        counterPrice:
          response.driverCounterPrice ?? 0,

        agreedPrice: 0,

        driver: null,

        verificationPin: "",
      });

      /* =========================================
         PERSIST ACTIVE RIDE

         Use the existing ride-details API so
         the stored object matches the previous
         PassengerRideResponse contract.
      ========================================= */

      try {
        const activeRide =
          await passengerRideApi.getRide(rideId);

        storeActiveRide(activeRide);
      } catch (storageError) {
        console.warn(
          "Ride created, but active ride synchronization failed:",
          storageError,
        );

        // Booking succeeded.
        // Do not report this as a booking failure.
        // SearchingDriver can retry synchronization
        // using the ride ID in the contexts.
      }

      return response;
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to request your ride.",
      );

      return null;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return {
    bookRide,
    submitting,
    error,
  };
}