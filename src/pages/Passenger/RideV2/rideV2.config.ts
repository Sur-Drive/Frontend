import type {
  CategoryOption,
  RideDriver,
  RideV2State,
  TierOption,
  VehicleCategory,
  VehicleKind,
} from "./rideV2.types";

export const RIDE_V2_BASE =
  "/passenger/ride-v2";

export const CATEGORIES: CategoryOption[] = [
  {
    id: "sedan",
    name: "Sedan",
    passengers: "Up to 4 passengers",
    luggage: "2 standard boxes",
  },
  {
    id: "suv",
    name: "SUV",
    passengers: "Up to 6 passengers",
    luggage: "4 standard boxes",
  },
  {
    id: "bus",
    name: "Bus",
    passengers: "Up to 18+ passengers",
    luggage: "10 standard boxes",
  },
];

export const VEHICLE_KINDS: VehicleKind[] = [
  {
    id: "compact-sedan",
    category: "sedan",
    name: "Compact Sedan",
    seats: 4,
  },
  {
    id: "mid-size-sedan",
    category: "sedan",
    name: "Mid-size Sedan",
    seats: 4,
  },
  {
    id: "full-size-sedan",
    category: "sedan",
    name: "Full-size Sedan",
    seats: 4,
  },
  {
    id: "compact-suv",
    category: "suv",
    name: "Compact SUV",
    seats: 5,
  },
  {
    id: "mid-size-suv",
    category: "suv",
    name: "Mid-size SUV",
    seats: 7,
  },
  {
    id: "full-size-suv",
    category: "suv",
    name: "Full-size SUV",
    seats: 7,
  },
  {
    id: "minivan",
    category: "suv",
    name: "Minivan / MPV",
    seats: 8,
  },
  {
    id: "minibus",
    category: "bus",
    name: "Minibus",
    seats: 12,
  },
  {
    id: "standard-bus",
    category: "bus",
    name: "Standard Bus",
    seats: 18,
  },
  {
    id: "large-bus",
    category: "bus",
    name: "Large Bus",
    seats: 24,
  },
];

export function getVehicleKinds(
  category: VehicleCategory,
  extraLarge: boolean,
) {
  return VEHICLE_KINDS.filter((kind) => {
    if (kind.category !== category) {
      return false;
    }

    if (extraLarge) {
      return kind.seats > 6;
    }

    return true;
  });
}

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

export const INITIAL_RIDE_V2: RideV2State = {
  category: "sedan",
  extraLarge: false,
  vehicleKindId: null,
  tier: null,

  paymentMethod: "wallet",

  systemPrice: 0,
  offerPrice: 0,
  counterPrice: 0,
  agreedPrice: 0,

  status: "planning",

  driver: null,

  verificationPin: "4829",
  vehicleMatched: null,

  rating: 0,
  feedback: [],
  comment: "",
};

export function formatMoney(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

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