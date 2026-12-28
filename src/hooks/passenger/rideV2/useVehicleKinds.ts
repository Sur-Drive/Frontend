import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  rideV2Api,
  type VehicleKindResponse,
} from "../../../api/passenger/rideV2.api";

import type {
  VehicleCategory,
  VehicleKind,
} from "../../../pages/Passenger/RideV2/rideV2.types";

function normalizeKind(
  item: VehicleKindResponse,
): VehicleKind {
  return {
    id: item.id,
    kindKey: item.kindKey,
    category: item.category,

    name: item.label,

    seats: item.maxSeats,
    seatRange: item.seats,

    minSeats: item.minSeats,
    maxSeats: item.maxSeats,

    standardBoxes: item.standardBoxes,
    isXl: item.isXl,
  };
}

interface Resource {
  key: string;
  kinds: VehicleKind[];
  loading: boolean;
  error: string;
}

export function useVehicleKinds(
  category: VehicleCategory,
  requiresXl: boolean,
) {
  const key = `${category}:${requiresXl}`;

  const [revision, setRevision] =
    useState(0);

  const [resource, setResource] =
    useState<Resource>({
      key: "",
      kinds: [],
      loading: true,
      error: "",
    });

  const refresh = useCallback(() => {
    setRevision((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;

    setResource({
      key,
      kinds: [],
      loading: true,
      error: "",
    });

    async function load() {
      try {
        const response =
          await rideV2Api.getVehicleKinds(
            category,
            requiresXl,
          );

        if (!Array.isArray(response)) {
          throw new Error(
            "Invalid vehicle catalog response.",
          );
        }

        const kinds = response
          .map(normalizeKind)
          .filter(
            (kind) =>
              kind.category === category &&
              (!requiresXl || kind.isXl),
          );

        if (!active) return;

        setResource({
          key,
          kinds,
          loading: false,
          error: "",
        });
      } catch (error) {
        if (!active) return;

        setResource({
          key,
          kinds: [],
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Unable to load vehicle kinds.",
        });
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [
    key,
    category,
    requiresXl,
    revision,
  ]);

  const current = resource.key === key;

  return {
    kinds: current ? resource.kinds : [],
    loading: !current || resource.loading,
    error: current ? resource.error : "",
    refresh,
  };
}