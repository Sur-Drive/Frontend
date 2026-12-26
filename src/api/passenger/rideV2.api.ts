import { passengerApi } from "./passengerClient";

import type {
  VehicleCategory,
  ServiceTier,
  PaymentMethod,
} from "../../pages/Passenger/RideV2/rideV2.types";

/* =====================================================
   VEHICLE CATALOG
===================================================== */

export interface VehicleKindResponse {
  id: string;
  category: VehicleCategory;
  kindKey: string;
  label: string;
  seats: string;
  minSeats: number;
  maxSeats: number;
  standardBoxes: number;
  isXl: boolean;
}

/* =====================================================
   LOCATION AND ROUTE
===================================================== */

export interface RidePoint {
  lat: number;
  lng: number;
  address?: string;
}

export interface RideRoute {
  distanceKm: number;
  durationMin: number;
  polyline: string;

  // Backend returns [longitude, latitude].
  path: [number, number][];
}

/* =====================================================
   ESTIMATE
===================================================== */

export interface EstimateRidePayload {
  pickup: RidePoint;
  dropoff: RidePoint;
  category: VehicleCategory;
  vehicleKind: string;
  serviceTier: ServiceTier;
}

export interface RideFareBreakdown {
  baseFare: number;
  distanceCharge: number;
  timeCharge: number;
  bookingFee: number;
  surgeMultiplier: number;
  surgeCharge: number;
  waitingFee: number;
  approvedFees: number;
  discount: number;
  promoDiscount: number;
  subtotal: number;
  total: number;
  pricingVersion: string;
  waitingMinutes: number;
  waitingGraceMin: number;
  commissionPercent: number;

  vehicleCategory: VehicleCategory;
  vehicleKind: string;
  serviceTier: ServiceTier;
}

export interface EstimateRideResponse {
  pickup: RidePoint;
  dropoff: RidePoint;
  stops: RidePoint[];

  category: VehicleCategory;
  vehicleKind: string;
  serviceTier: ServiceTier;
  requiresXl: boolean;

  route: RideRoute;
  fare: RideFareBreakdown;

  estimatedFare: number;
  systemPrice: number;
}

/* =====================================================
   BOOKING
===================================================== */

type BookRideBase = EstimateRidePayload & {
  stops?: RidePoint[];
  requiresXl: boolean;
  paymentMethod: PaymentMethod;
};

export type BookRidePayload = BookRideBase &
  (
    | {
        pricingMode: "system";
      }
    | {
        pricingMode: "rider_offer";
        riderOfferPrice: number;
      }
  );

export interface BookRideResponse {
  id: string;
  riderId: string;
  driverId: string | null;

  status: string;

  pickup: RidePoint;
  dropoff: RidePoint;
  stops: RidePoint[];

  rideType: string;

  paymentMethod: PaymentMethod;
  pricingMode: string;
  priceAgreement: string;
  pricingVersion: string;

  systemPrice: number;
  estimatedFare: number;
  effectivePrice: number;

  riderOfferPrice: number | null;
  driverCounterPrice: number | null;

  counterExpiresAt: string | null;
  counterExpired: boolean | null;

  estimatedDistanceKm: number;
  estimatedDurationMin: number;

  actualDistanceKm: number | null;
  actualDurationMin: number | null;

  finalFare: number | null;

  fareBreakdown: Record<string, unknown>;

  cancellationFee: number;
  cancellationReason: string | null;
  cancelledBy: string | null;

  promoCode: string | null;
  promoDiscount: number;

  vehicle: unknown;

  matchConfirmation: {
    confirmedAt: string | null;
    confirmedByRider: boolean | null;
    mismatchReason: string | null;
  };

  timestamps: Record<string, unknown>;

  createdAt: string;
  updatedAt: string;
}

/* =====================================================
   VERIFICATION
===================================================== */

export type VerifyMatchPayload =
  | {
      matches: true;
    }
  | {
      matches: false;
      mismatchReason: string;
      note?: string;
    };

/* =====================================================
   COMPLETION
===================================================== */

export interface CompleteRideResponse {
  finalFare: number;
  platformCommission: number;
  driverEarnings: number;
  priceAgreement: string;
}

const access = {
  authMode: "access" as const,
};

const ridePath = (rideId: string) =>
  `/rides/${encodeURIComponent(rideId)}`;

/* =====================================================
   API
===================================================== */

export const rideV2Api = {
  getVehicleKinds(
    category?: VehicleCategory,
    requiresXl?: boolean,
  ) {
    return passengerApi.get<VehicleKindResponse[]>(
      "/vehicle-kinds",
      {
        ...access,
        params: {
          category,
          requiresXl: requiresXl
            ? true
            : undefined,
        },
      },
    );
  },

  estimate(payload: EstimateRidePayload) {
    return passengerApi.post<EstimateRideResponse>(
      "/rides/estimate",
      payload,
      access,
    );
  },

  book(payload: BookRidePayload) {
    return passengerApi.post<BookRideResponse>(
      "/rides/book",
      payload,
      access,
    );
  },

  acceptCounter(rideId: string) {
    return passengerApi.patch<unknown>(
      `${ridePath(rideId)}/match/accept-counter`,
      {},
      access,
    );
  },

  rejectCounter(rideId: string) {
    return passengerApi.patch<unknown>(
      `${ridePath(rideId)}/match/reject-counter`,
      {},
      access,
    );
  },

  makeNewOffer(
    rideId: string,
    offerPrice: number,
  ) {
    return passengerApi.patch<unknown>(
      `${ridePath(rideId)}/match/rider-offer`,
      { offerPrice },
      access,
    );
  },

  verifyMatch(
    rideId: string,
    payload: VerifyMatchPayload,
  ) {
    return passengerApi.patch<unknown>(
      `${ridePath(rideId)}/verify-match`,
      payload,
      access,
    );
  },

  complete(rideId: string) {
    return passengerApi.post<CompleteRideResponse>(
      `${ridePath(rideId)}/complete`,
      {},
      access,
    );
  },

  rate(
    rideId: string,
    rating: number,
    comment: string,
  ) {
    return passengerApi.post<unknown>(
      `${ridePath(rideId)}/rate`,
      { rating, comment },
      access,
    );
  },
};