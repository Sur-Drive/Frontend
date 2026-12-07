import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  INITIAL_RIDE_V2,
  PREVIEW_DRIVER,
  VEHICLE_KINDS,
} from "./rideV2.config";

import type {
  RideV2State,
  VehicleCategory,
  TierOption,
  PaymentMethod,
} from "./rideV2.types";

interface RideV2ContextValue {
  booking: RideV2State;

  updateBooking: (
    updates: Partial<RideV2State>,
  ) => void;

  selectCategory: (
    category: VehicleCategory,
  ) => void;

  toggleExtraLarge: (
    enabled: boolean,
  ) => void;

  selectVehicleKind: (
    id: string,
  ) => void;

  selectTier: (
    tier: TierOption,
  ) => void;

  selectPaymentMethod: (
    method: PaymentMethod,
  ) => void;

  assignPreviewDriver: (
    price: number,
  ) => void;

  resetBooking: () => void;
}

const RideV2Context =
  createContext<RideV2ContextValue | null>(
    null,
  );

export function RideV2Provider({
  children,
}: {
  children: ReactNode;
}) {
  const [booking, setBooking] =
    useState<RideV2State>(
      INITIAL_RIDE_V2,
    );

  const updateBooking = useCallback(
    (updates: Partial<RideV2State>) => {
      setBooking((previous) => ({
        ...previous,
        ...updates,
      }));
    },
    [],
  );

  const selectCategory = useCallback(
    (category: VehicleCategory) => {
      setBooking((previous) => {
        if (
          previous.extraLarge &&
          category === "sedan"
        ) {
          return previous;
        }

        return {
          ...previous,
          category,
          vehicleKindId: null,
          tier: null,
          systemPrice: 0,
          offerPrice: 0,
          counterPrice: 0,
          agreedPrice: 0,
        };
      });
    },
    [],
  );

  const toggleExtraLarge = useCallback(
    (enabled: boolean) => {
      setBooking((previous) => ({
        ...previous,
        extraLarge: enabled,

        category:
          enabled &&
          previous.category === "sedan"
            ? "suv"
            : previous.category,

        vehicleKindId: null,
        tier: null,
        systemPrice: 0,
        offerPrice: 0,
        counterPrice: 0,
        agreedPrice: 0,
      }));
    },
    [],
  );

  const selectVehicleKind = useCallback(
    (id: string) => {
      setBooking((previous) => {
        const kind = VEHICLE_KINDS.find(
          (item) => item.id === id,
        );

        if (
          !kind ||
          kind.category !==
            previous.category ||
          (previous.extraLarge &&
            kind.seats <= 6)
        ) {
          return previous;
        }

        return {
          ...previous,
          vehicleKindId: id,
          tier: null,
          systemPrice: 0,
          offerPrice: 0,
          counterPrice: 0,
          agreedPrice: 0,
        };
      });
    },
    [],
  );

  const selectTier = useCallback(
    (tier: TierOption) => {
      setBooking((previous) => ({
        ...previous,
        tier,
        systemPrice: tier.price,
        offerPrice: tier.price,
        counterPrice: 0,
        agreedPrice: tier.price,
      }));
    },
    [],
  );

  const selectPaymentMethod =
    useCallback(
      (method: PaymentMethod) => {
        updateBooking({
          paymentMethod: method,
        });
      },
      [updateBooking],
    );

  const assignPreviewDriver =
    useCallback((price: number) => {
      setBooking((previous) => ({
        ...previous,
        agreedPrice: price,
        status: "assigned",
        driver: {
          ...PREVIEW_DRIVER,
          vehicle: {
            ...PREVIEW_DRIVER.vehicle,
            name:
              previous.category === "suv"
                ? "Toyota Highlander"
                : previous.category === "bus"
                  ? "Toyota Coaster"
                  : "Toyota Camry",
            grade:
              previous.tier?.grade ?? "A",
          },
        },
      }));
    }, []);

  const resetBooking = useCallback(
    () => {
      setBooking({
        ...INITIAL_RIDE_V2,
        feedback: [],
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      booking,
      updateBooking,
      selectCategory,
      toggleExtraLarge,
      selectVehicleKind,
      selectTier,
      selectPaymentMethod,
      assignPreviewDriver,
      resetBooking,
    }),
    [
      booking,
      updateBooking,
      selectCategory,
      toggleExtraLarge,
      selectVehicleKind,
      selectTier,
      selectPaymentMethod,
      assignPreviewDriver,
      resetBooking,
    ],
  );

  return (
    <RideV2Context.Provider value={value}>
      {children}
    </RideV2Context.Provider>
  );
}

export function useRideV2() {
  const context = useContext(
    RideV2Context,
  );

  if (!context) {
    throw new Error(
      "useRideV2 must be used within RideV2Provider",
    );
  }

  return context;
}