import type {
  CategoryOption,
  RideDriver,
  RideV2State,
  TierOption,
  VehicleCategory,
} from "./rideV2.types";

export const RIDE_V2_BASE =
  "/passenger/ride-v2";

/* =====================================================
   VEHICLE CATEGORY PRESENTATION
===================================================== */

export const CATEGORIES: CategoryOption[] = [
  {
    id: "sedan",
    name: "Sedan",
    passengers: "Up to 5 seats",
    luggage: "Up to 3 standard boxes",
  },
  {
    id: "suv",
    name: "SUV",
    passengers: "5–18 seats",
    luggage: "Up to 8 standard boxes",
  },
  {
    id: "bus",
    name: "Bus",
    passengers: "10–60 seats",
    luggage: "Up to 20 standard boxes",
  },
];

/* =====================================================
   SERVICE TIER DEFINITIONS

   Prices are provided by POST /rides/estimate.
===================================================== */

export type TierDefinition = Pick<
  TierOption,
  "id" | "grade" | "name" | "description"
>;

export function getServiceTierDefinitions(
  category: VehicleCategory,
): TierDefinition[] {
  const tiers: TierDefinition[] = [
    {
      id: "comfort",
      grade: "A",
      name: "Comfort",
      description: "Newest, best-kept vehicles",
    },
    {
      id: "economy",
      grade: "B",
      name: "Economy",
      description: "Good condition, everyday value",
    },
  ];

  if (category === "sedan") {
    tiers.push({
      id: "affordable",
      grade: "C",
      name: "Affordable",
      description: "Budget-friendly everyday rides",
    });
  }

  return tiers;
}

/* =====================================================
   INITIAL BOOKING STATE
===================================================== */

export const INITIAL_RIDE_V2: RideV2State = {
  rideId: null,
  backendStatus: null,

  category: "sedan",
  extraLarge: false,

  vehicleKindId: null,
  vehicleKind: null,

  tier: null,

  paymentMethod: "wallet",
  pricingMode: "system",

  systemPrice: 0,
  offerPrice: 0,
  counterPrice: 0,
  agreedPrice: 0,

  status: "planning",

  driver: null,

  verificationPin: "",
  vehicleMatched: null,

  rating: 0,
  feedback: [],
  comment: "",
};

/* =====================================================
   CURRENCY
===================================================== */

export function formatMoney(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

/* =====================================================
   DRIVER FEEDBACK
===================================================== */

export const FEEDBACK_OPTIONS = [
  "Car matched the photos",
  "Car didn't match photos",
  "Clean car",
  "Professional",
  "Smooth driving",
  "On time",
  "Great conversation",
  "Friendly",
  "Driver asked for extra fee",
  "AC not working",
  "Car not clean",
];




//DELETE FROM HERE LATER


export function getServiceTiers(
  category: VehicleCategory,
): TierOption[] {
  const prices = {
    sedan: {
      comfort: 4500,
      economy: 3500,
      affordable: 2500,
    },
    suv: {
      comfort: 6500,
      economy: 4800,
      affordable: 0,
    },
    bus: {
      comfort: 12000,
      economy: 9500,
      affordable: 0,
    },
  };

  const price = prices[category];

  const tiers: TierOption[] = [
    {
      id: "comfort",
      grade: "A",
      name: "Comfort",
      description: "Newest, best-kept vehicles",
      price: price.comfort,
      eta: 4,
    },
    {
      id: "economy",
      grade: "B",
      name: "Economy",
      description: "Good condition, everyday value",
      price: price.economy,
      eta: 4,
    },
  ];

  if (category === "sedan") {
    tiers.push({
      id: "affordable",
      grade: "C",
      name: "Affordable",
      description: "Budget-friendly everyday rides",
      price: price.affordable,
      eta: 6,
    });
  }

  return tiers;
}

export const PREVIEW_DRIVER: RideDriver = {
  id: "preview-driver",
  name: "Abubakar M.",
  rating: 4.9,
  completedRides: 256,
  vehicle: {
    name: "Toyota Camry",
    color: "Silver",
    plateNumber: "ABC-123-XY",
    grade: "A",
    checkedAt: "28 Nov 2026",
  },
};

