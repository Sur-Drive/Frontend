import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  rideV2Api,
  type EstimateRidePayload,
} from "../../../api/passenger/rideV2.api";

import {
  getServiceTierDefinitions,
} from "../../../pages/Passenger/RideV2/rideV2.config";

import {
  buildEstimatePayload,
  getEstimateKey,
} from "../../../pages/Passenger/RideV2/rideV2.utils";

import type {
  TierOption,
  RideV2State,
} from "../../../pages/Passenger/RideV2/rideV2.types";

import type {
  PassengerRideState,
} from "../../../types/passengerRide";

interface EstimateResource {
  key: string;
  tiers: TierOption[];
  loading: boolean;
  error: string;
  warning: string;
}

function normalizeRoutePoints(
  path: unknown,
): { lat: number; lng: number }[] {
  if (!Array.isArray(path)) {
    return [];
  }

  return path.flatMap((point) => {
    if (
      !Array.isArray(point) ||
      point.length < 2
    ) {
      return [];
    }

    // Backend path uses [longitude, latitude].

    const [lng, lat] = point;

    if (
      typeof lat !== "number" ||
      typeof lng !== "number" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      Math.abs(lat) > 90 ||
      Math.abs(lng) > 180
    ) {
      return [];
    }

    return [{ lat, lng }];
  });
}

export function useRideEstimates(
  ride: PassengerRideState,
  booking: RideV2State,
) {
  const key = getEstimateKey(
    ride,
    booking,
  );

  const [revision, setRevision] =
    useState(0);

  const [resource, setResource] =
    useState<EstimateResource>({
      key: "",
      tiers: [],
      loading: true,
      error: "",
      warning: "",
    });

  const refresh = useCallback(() => {
    setRevision(
      (previous) => previous + 1,
    );
  }, []);

  let requestJson = "";
  let validationError = "";

  try {
    if (ride.stops.length > 0) {
      throw new Error(
        "Multi-stop fare estimation is not yet available.",
      );
    }

    const requests =
      getServiceTierDefinitions(
        booking.category,
      ).map((tier) => ({
        tier,

        payload: buildEstimatePayload(
          ride,
          booking,
          tier.id,
        ),
      }));

    requestJson = JSON.stringify(requests);
  } catch (error) {
    validationError =
      error instanceof Error
        ? error.message
        : "Invalid ride details.";
  }

  useEffect(() => {
    let active = true;

    if (validationError || !requestJson) {
      setResource({
        key,
        tiers: [],
        loading: false,
        error: validationError,
        warning: "",
      });

      return;
    }

    setResource({
      key,
      tiers: [],
      loading: true,
      error: "",
      warning: "",
    });

    async function load() {
      const requests = JSON.parse(
        requestJson,
      ) as Array<{
        tier: ReturnType<
          typeof getServiceTierDefinitions
        >[number];

        payload: EstimateRidePayload;
      }>;

      const results =
        await Promise.allSettled(
          requests.map(
            async ({ tier, payload }) => {
              const response =
                await rideV2Api.estimate(
                  payload,
                );

              const price =
                response.systemPrice;

              if (
                !Number.isFinite(price) ||
                price <= 0
              ) {
                throw new Error(
                  "Invalid fare estimate.",
                );
              }

              return {
                ...tier,

                price,

                // Driver arrival ETA is not
                // provided by this endpoint.
                eta: null,

                distanceKm:
                  Number.isFinite(
                    response.route?.distanceKm,
                  )
                    ? response.route.distanceKm
                    : undefined,

                durationMin:
                  Number.isFinite(
                    response.route?.durationMin,
                  )
                    ? response.route.durationMin
                    : undefined,

                routePoints:
                  normalizeRoutePoints(
                    response.route?.path,
                  ),

                fareBreakdown: response.fare
                  ? { ...response.fare }
                  : undefined,

                estimateKey: key,
              } satisfies TierOption;
            },
          ),
        );

      if (!active) return;

      const tiers: TierOption[] = [];

      for (const result of results) {
        if (result.status === "fulfilled") {
          tiers.push(result.value);
        }
      }

      const failed =
        results.length - tiers.length;

      setResource({
        key,
        tiers,
        loading: false,

        error:
          tiers.length === 0
            ? "Unable to calculate fares. Please try again."
            : "",

        warning:
          tiers.length > 0 && failed > 0
            ? "Some service tier estimates could not be loaded."
            : "",
      });
    }

    void load();

    return () => {
      active = false;
    };
  }, [
    key,
    requestJson,
    validationError,
    revision,
  ]);

  const current =
    resource.key === key;

  return {
    tiers: current
      ? resource.tiers
      : [],

    loading:
      !current || resource.loading,

    error: current
      ? resource.error
      : "",

    warning: current
      ? resource.warning
      : "",

    estimateKey: key,

    refresh,
  };
}