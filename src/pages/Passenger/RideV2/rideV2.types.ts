export type VehicleCategory =
  | "sedan"
  | "suv"
  | "bus";

export type VehicleGrade = "A" | "B" | "C";

export type ServiceTier =
  | "comfort"
  | "economy"
  | "affordable";

export type PaymentMethod =
  | "wallet"
  | "card";

export type PricingMode =
  | "system"
  | "rider_offer"
  | "counter_offer";

export type RideV2Status =
  | "planning"
  | "selecting"
  | "requested"
  | "searching"
  | "offer-pending"
  | "counter-offer"
  | "assigned"
  | "en-route"
  | "arrived"
  | "verified"
  | "in-trip"
  | "completed"
  | "cancelled";

export interface VehicleKind {
  id: string;
  kindKey: string;
  category: VehicleCategory;
  name: string;

  seats: number;
  seatRange: string;
  minSeats: number;
  maxSeats: number;

  standardBoxes: number;
  isXl: boolean;
}

export interface CategoryOption {
  id: VehicleCategory;
  name: string;
  passengers: string;
  luggage: string;
}

export interface TierOption {
  id: ServiceTier;
  grade: VehicleGrade;
  name: string;
  description: string;

  price: number;
  eta: number | null;

  distanceKm?: number;
  durationMin?: number;

  routePoints?: {
    lat: number;
    lng: number;
  }[];

  fareBreakdown?: Record<string, unknown>;
  estimateKey?: string;
}

export interface RideDriver {
  id: string;
  name: string;

  rating: number;
  completedRides: number;

  avatar?: string;

  vehicle: {
    name: string;
    color: string;
    plateNumber: string;
    image?: string;
    grade: VehicleGrade;
    checkedAt: string;
  };
}

export interface RideV2State {
  rideId: string | null;
  backendStatus: string | null;

  category: VehicleCategory;
  extraLarge: boolean;

  vehicleKindId: string | null;
  vehicleKind: VehicleKind | null;

  tier: TierOption | null;

  paymentMethod: PaymentMethod;
  pricingMode: PricingMode;

  systemPrice: number;
  offerPrice: number;
  counterPrice: number;
  agreedPrice: number;

  status: RideV2Status;

  driver: RideDriver | null;

  verificationPin: string;
  vehicleMatched: boolean | null;

  rating: number;
  feedback: string[];
  comment: string;
}