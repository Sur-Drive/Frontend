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

export type RideV2Status =
  | "planning"
  | "selecting"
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
  category: VehicleCategory;
  name: string;
  seats: number;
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
  eta: number;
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
  category: VehicleCategory;
  extraLarge: boolean;
  vehicleKindId: string | null;
  tier: TierOption | null;

  paymentMethod: PaymentMethod;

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