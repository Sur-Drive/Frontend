import type { DriverRideView } from "./rideMap";
import type { RideOffer } from "../hooks/useRideSocket";

/**
 * Which "New Ride Request" screen to show:
 *  - negotiable : the rider named their own price (accept / counter / decline)
 *  - system     : plain request at the system price (accept / decline)
 *  - lower_grade: rider asked for a lower class than the driver's vehicle;
 *                 paid that class's rate (accept / decline, with a warning)
 */
export type OfferKind = "negotiable" | "system" | "lower_grade";

export interface OfferTag {
  label: string;
  /** purple = about the vehicle, amber = something to notice */
  tone: "purple" | "amber";
}

export interface OfferView {
  kind: OfferKind;
  /** Platform price. For lower_grade this is the lower class's rate. */
  systemPrice?: number;
  /** What the rider offered (negotiable only). */
  riderOffer?: number;
  /** Name of the class the rider asked for, e.g. "Economy" (lower_grade only). */
  requestedClass?: string;
  /** How the driver's vehicle is described, e.g. "Grade A (Comfort)" (lower_grade only). */
  vehicleLabel?: string;
  tags: OfferTag[];
}

export interface DriverVehicleInfo {
  /** from GET /ride-drivers/vehicle: "economy" | "comfort" | "suv" */
  category?: string;
  /** vehicle assessment grade, e.g. "A" */
  grade?: string;
  /** vehicle assessment tier, e.g. "Comfort" */
  tier?: string;
}

const RANK: [RegExp, number][] = [
  [/econ|standard|basic/i, 0],
  [/comfort/i, 1],
  [/suv|premium|xl|luxury|business|executive/i, 2],
];
const rank = (s?: string) =>
  s ? RANK.find(([re]) => re.test(s))?.[1] : undefined;

const cap = (s: string) =>
  s.length <= 3 ? s.toUpperCase() : s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
const pretty = (s: string) => s.replace(/[_-]+/g, " ").split(" ").map(cap).join(" ");

/** Works out the screen + tags from the socket offer, the ride and the driver's vehicle. */
export function buildOfferView(
  offer: RideOffer | null | undefined,
  ride: DriverRideView | undefined,
  driver: DriverVehicleInfo = {},
): OfferView {
  const systemPrice =
    offer?.systemPrice ?? ride?.systemPrice ?? offer?.estimatedFare ?? ride?.fare;
  const riderOffer = offer?.riderOffer ?? ride?.riderOffer;
  const requested = offer?.requestedCategory ?? ride?.requestedCategory;

  const driverClass = driver.tier ?? driver.category;
  const rr = rank(requested);
  const dr = rank(driverClass);
  const lowerGrade = rr !== undefined && dr !== undefined && rr < dr;
  const negotiable =
    !lowerGrade &&
    riderOffer !== undefined &&
    riderOffer > 0 &&
    systemPrice !== undefined &&
    riderOffer !== systemPrice;

  const tags: OfferTag[] = [];
  if (driver.category) tags.push({ label: pretty(driver.category), tone: "purple" });
  if (driver.grade || driver.tier) {
    tags.push({
      label: [driver.grade && `Grade ${driver.grade}`, driver.tier && pretty(driver.tier)]
        .filter(Boolean)
        .join(" · "),
      tone: "purple",
    });
  }
  if (lowerGrade && requested) tags.push({ label: `${pretty(requested)} request`, tone: "amber" });
  else if (ride?.extraLarge) tags.push({ label: "Extra Large", tone: "amber" });

  return {
    kind: lowerGrade ? "lower_grade" : negotiable ? "negotiable" : "system",
    systemPrice,
    riderOffer: negotiable ? riderOffer : undefined,
    requestedClass: lowerGrade && requested ? pretty(requested) : undefined,
    vehicleLabel: lowerGrade
      ? driver.grade && driver.tier
        ? `Grade ${driver.grade} (${pretty(driver.tier)})`
        : driverClass
          ? pretty(driverClass)
          : undefined
      : undefined,
    tags,
  };
}

/** 45 -> "0:45" */
export const clock = (secs: number) =>
  `${Math.floor(secs / 60)}:${String(Math.max(0, secs % 60)).padStart(2, "0")}`;

/** Counter-offer moves in ₦100 steps. */
export const COUNTER_STEP = 100;

/**
 * Where the counter-offer starts: halfway between the rider's offer and the
 * system price, rounded up to the next ₦100 (5,800 & 6,500 -> 6,200).
 */
export function defaultCounter(riderOffer: number, systemPrice: number) {
  const mid = Math.ceil((riderOffer + systemPrice) / 2 / COUNTER_STEP) * COUNTER_STEP;
  return Math.min(systemPrice, Math.max(riderOffer + COUNTER_STEP, mid));
}
