// /**
//  * Turns whatever the backend returns for a ride into one flat shape the
//  * driver screens can render. Field names are matched defensively because the
//  * exact response shape isn't documented — open the console, look at the
//  * "[ride] raw" log, and if something shows "—" add its real key below.
//  */
// export interface DriverRideView {
//   id?: string;
//   status?: string;
//   fare?: number;
//   tip?: number;
//   currency: string;
//   passengerName: string;
//   passengerInitials: string;
//   passengerRating?: number;
//   passengerTrips?: number;
//   passengerPhone?: string;
//   passengerPhoto?: string;
//   pickupAddress: string;
//   dropoffAddress: string;
//   pickupCoords?: { lat: number; lng: number };
//   dropoffCoords?: { lat: number; lng: number };
//   pickupShort: string;
//   dropoffShort: string;
//   distanceToPickup?: string;
//   durationToPickup?: string;
//   tripDistance?: string;
//   tripDuration?: string;
// }

// const pick = (...vals: any[]) =>
//   vals.find((v) => v !== undefined && v !== null && v !== "");

// const addrOf = (p: any): string | undefined =>
//   typeof p === "string"
//     ? p
//     : pick(p?.address, p?.formattedAddress, p?.name, p?.label, p?.description);

// const num = (v: any): number | undefined => {
//   const n = typeof v === "string" ? parseFloat(v) : v;
//   return typeof n === "number" && !isNaN(n) ? n : undefined;
// };

// const km = (v: any) => {
//   const n = num(v);
//   if (n === undefined) return undefined;
//   // metres vs km: backends usually send metres for big numbers
//   return n > 100 ? `${(n / 1000).toFixed(1)} km` : `${n.toFixed(1)} km`;
// };
// const mins = (v: any) => {
//   const n = num(v);
//   if (n === undefined) return undefined;
//   return n > 300 ? `${Math.round(n / 60)} min` : `${Math.round(n)} min`; // secs vs mins
// };

// const coordsOf = (o: any, latKeys: string[], lngKeys: string[]) => {
//   if (!o) return undefined;
//   const lat = num(pick(...latKeys.map((k) => o[k])));
//   const lng = num(pick(...lngKeys.map((k) => o[k])));
//   return lat !== undefined && lng !== undefined ? { lat, lng } : undefined;
// };

// export const unwrapRide = (raw: any) => raw?.data?.ride ?? raw?.ride ?? raw?.data ?? raw;

// export function mapRide(raw: any): DriverRideView {
//   const r = unwrapRide(raw) ?? {};
//   const pax = pick(r.passenger, r.rider, r.user, r.customer) ?? {};
//   const name =
//     pick(
//       pax.name,
//       pax.fullName,
//       [pax.firstName, pax.lastName].filter(Boolean).join(" ") || undefined,
//       r.passengerName,
//       r.riderName,
//     ) ?? "Passenger";

//   const pickupAddress =
//     addrOf(pick(r.pickup, r.pickupLocation, r.origin, r.from)) ??
//     pick(r.pickupAddress, r.originAddress) ??
//     "—";
//   const dropoffAddress =
//     addrOf(pick(r.dropoff, r.dropoffLocation, r.destination, r.to)) ??
//     pick(r.dropoffAddress, r.destinationAddress) ??
//     "—";

//   const pk = pick(r.pickup, r.pickupLocation, r.origin, r.from);
//   const dp = pick(r.dropoff, r.dropoffLocation, r.destination, r.to);
//   const pickupCoords =
//     coordsOf(pk, ["lat", "latitude"], ["lng", "lon", "longitude"]) ??
//     coordsOf(r, ["pickupLat", "pickupLatitude", "originLat"], ["pickupLng", "pickupLongitude", "originLng"]);
//   const dropoffCoords =
//     coordsOf(dp, ["lat", "latitude"], ["lng", "lon", "longitude"]) ??
//     coordsOf(r, ["dropoffLat", "dropoffLatitude", "destLat", "destinationLat"], ["dropoffLng", "dropoffLongitude", "destLng", "destinationLng"]);

//   const short = (a: string) => (a === "—" ? a : a.split(",")[0]);

//   return {
//     id: pick(r.id, r._id, r.rideId),
//     status: pick(r.status, r.state),
//     fare: num(pick(r.fare, r.estimatedFare, r.totalFare, r.price, r.amount, r.pricing?.total)),
//     tip: num(pick(r.tip, r.tipAmount)),
//     currency: pick(r.currency, "NGN") as string,
//     passengerName: name,
//     passengerInitials:
//       name
//         .split(" ")
//         .filter(Boolean)
//         .slice(0, 2)
//         .map((w: string) => w[0]?.toUpperCase())
//         .join("") || "P",
//     passengerRating: num(pick(pax.rating, pax.averageRating, r.passengerRating)),
//     passengerPhone: pick(pax.phoneNumber, pax.phone, r.passengerPhone, r.riderPhone),
//     passengerPhoto: pick(pax.profilePicture, pax.photo, pax.avatar, pax.imageUrl),
//     passengerTrips: num(pick(pax.totalRides, pax.completedRides, pax.tripsCompleted)),
//     pickupAddress,
//     dropoffAddress,
//     pickupCoords,
//     dropoffCoords,
//     pickupShort: short(pickupAddress),
//     dropoffShort: short(dropoffAddress),
//     distanceToPickup: km(pick(r.pickupDistance, r.distanceToPickup, r.driverDistance)),
//     durationToPickup: mins(pick(r.pickupEta, r.etaToPickup, r.driverEta, r.etaMinutes)),
//     tripDistance: km(pick(r.distance, r.distanceKm, r.estimatedDistance, r.tripDistance)),
//     tripDuration: mins(pick(r.duration, r.durationMinutes, r.estimatedDuration, r.tripDuration)),
//   };
// }

// export const naira = (n?: number) =>
//   n === undefined ? "—" : `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;

// /** Which screen step a ride's backend status corresponds to. */
// export function stepForStatus(s?: string) {
//   switch (s) {
//     case "driver_en_route":
//       return "details";
//     case "driver_arrived":
//       return "notified";
//     case "ride_started":
//     case "ride_in_progress":
//       return "dropoff";
//     case "ride_completed":
//     case "payment_pending":
//     case "paid":
//       return "confirm";
//     default:
//       return "request";
//   }
// }

// export const ACTIVE_STATUSES = [
//   "driver_assigned",
//   "driver_en_route",
//   "driver_arrived",
//   "ride_started",
//   "ride_in_progress",
// ] as const;

// /** Reads GET /eta whatever it nests under; returns display strings. */
// export function mapEta(raw: any): { duration?: string; distance?: string } {
//   const r = raw?.data ?? raw ?? {};
//   const secs = num(pick(r.durationSeconds, r.etaSeconds, r.duration?.value));
//   const durRaw = pick(r.etaMinutes, r.durationMinutes, r.eta, r.duration, r.durationText);
//   const distRaw = pick(r.distanceMeters, r.distanceKm, r.distance?.value, r.distance, r.distanceText);
//   return {
//     duration:
//       secs !== undefined
//         ? `${Math.max(1, Math.round(secs / 60))} min`
//         : typeof durRaw === "string" && isNaN(Number(durRaw))
//           ? durRaw
//           : mins(durRaw),
//     distance:
//       typeof distRaw === "string" && isNaN(Number(distRaw)) ? distRaw : km(distRaw),
//   };
// }

/**
 * Turns whatever the backend returns for a ride into one flat shape the
 * driver screens can render. Field names are matched defensively because the
 * exact response shape isn't documented — open the console, look at the
 * "[ride] raw" log, and if something shows "—" add its real key below.
 */
export interface DriverRideView {
  id?: string;
  status?: string;
  fare?: number;
  /** What the passenger offered to pay, when they named their own price. */
  riderOffer?: number;
  /** The platform's own price for the trip (before any rider offer). */
  systemPrice?: number;
  /** Class the passenger asked for ("economy" | "comfort" | "suv" ...). */
  requestedCategory?: string;
  /** Passenger flagged the trip as extra large (luggage / group). */
  extraLarge?: boolean;
  tip?: number;
  currency: string;
  passengerName: string;
  passengerInitials: string;
  passengerRating?: number;
  passengerTrips?: number;
  passengerPhone?: string;
  passengerPhoto?: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickupCoords?: { lat: number; lng: number };
  dropoffCoords?: { lat: number; lng: number };
  pickupShort: string;
  dropoffShort: string;
  distanceToPickup?: string;
  durationToPickup?: string;
  tripDistance?: string;
  tripDuration?: string;
}

const pick = (...vals: any[]) =>
  vals.find((v) => v !== undefined && v !== null && v !== "");

const addrOf = (p: any): string | undefined =>
  typeof p === "string"
    ? p
    : pick(p?.address, p?.formattedAddress, p?.name, p?.label, p?.description);

const num = (v: any): number | undefined => {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return typeof n === "number" && !isNaN(n) ? n : undefined;
};

const km = (v: any) => {
  // Some backends send { value, text } / { meters } instead of a bare number.
  const raw =
    v && typeof v === "object" ? pick(v.value, v.meters, v.metres, v.km) : v;
  const n = num(raw);
  if (n === undefined) return undefined;
  // metres vs km: backends usually send metres for big numbers
  return n > 100 ? `${(n / 1000).toFixed(1)} km` : `${n.toFixed(1)} km`;
};

/** Straight-line distance between two points (fallback when the API has none). */
const straightLineKm = (
  a?: { lat: number; lng: number },
  b?: { lat: number; lng: number },
) => {
  if (!a || !b) return undefined;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  const d = 2 * 6371 * Math.asin(Math.sqrt(h));
  return Number.isFinite(d) ? `≈ ${d.toFixed(1)} km` : undefined;
};
const mins = (v: any) => {
  const n = num(v);
  if (n === undefined) return undefined;
  return n > 300 ? `${Math.round(n / 60)} min` : `${Math.round(n)} min`; // secs vs mins
};

const coordsOf = (o: any, latKeys: string[], lngKeys: string[]) => {
  if (!o) return undefined;
  const lat = num(pick(...latKeys.map((k) => o[k])));
  const lng = num(pick(...lngKeys.map((k) => o[k])));
  return lat !== undefined && lng !== undefined ? { lat, lng } : undefined;
};

const PHOTO_KEYS = [
  "profilePicture",
  "profilePhoto",
  "profileImage",
  "profileImageUrl",
  "profilePictureUrl",
  "profile_picture",
  "profile_photo",
  "profile_image",
  "photo",
  "photoUrl",
  "photoURL",
  "avatar",
  "avatarUrl",
  "image",
  "imageUrl",
  "picture",
  "pictureUrl",
  "pic",
  "selfie",
  "faceImage",
];

/**
 * Finds the object that describes the passenger on a ride. Tries the usual
 * keys first, then any key that looks like a person (rider, passenger,
 * customer, requester, user, account, profile) and is not the driver.
 */
function findPerson(r: any): any {
  const direct = pick(
    r.passenger,
    r.rider,
    r.user,
    r.customer,
    r.requester,
    r.riderProfile,
    r.passengerProfile,
    r.riderInfo,
    r.passengerInfo,
  );
  if (direct && typeof direct === "object") return direct;
  for (const k of Object.keys(r)) {
    const v = r[k];
    if (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      /rider|passenger|customer|requester|booker|user|account|profile/i.test(
        k,
      ) &&
      !/driver|vehicle/i.test(k)
    ) {
      return v;
    }
  }
  return {};
}

export const unwrapRide = (raw: any) =>
  raw?.data?.ride ?? raw?.ride ?? raw?.data ?? raw;

export function mapRide(raw: any): DriverRideView {
  const r = unwrapRide(raw) ?? {};
  const pax = findPerson(r);
  // Flat fields some backends put on the ride itself (passengerName, riderFirstName, ...).
  const flatFirst = pick(
    r.passengerFirstName,
    r.riderFirstName,
    r.customerFirstName,
    r.firstName,
  );
  const flatLast = pick(
    r.passengerLastName,
    r.riderLastName,
    r.customerLastName,
    r.lastName,
  );
  const name =
    pick(
      pax.name,
      pax.fullName,
      pax.full_name,
      pax.displayName,
      pax.username,
      [pax.firstName ?? pax.first_name, pax.lastName ?? pax.last_name]
        .filter(Boolean)
        .join(" ") || undefined,
      r.passengerName,
      r.riderName,
      r.riderFullName,
      r.passengerFullName,
      r.customerName,
      r.requesterName,
      [flatFirst, flatLast].filter(Boolean).join(" ") || undefined,
    ) ?? "Passenger";
  const photo = pick(
    ...PHOTO_KEYS.map((k) => pax[k]),
    r.passengerPhoto,
    r.passengerImage,
    r.passengerAvatar,
    r.passengerProfilePicture,
    r.riderPhoto,
    r.riderImage,
    r.riderAvatar,
    r.riderProfilePicture,
    r.customerPhoto,
  );

  const pickupAddress =
    addrOf(pick(r.pickup, r.pickupLocation, r.origin, r.from)) ??
    pick(r.pickupAddress, r.originAddress) ??
    "—";
  const dropoffAddress =
    addrOf(pick(r.dropoff, r.dropoffLocation, r.destination, r.to)) ??
    pick(r.dropoffAddress, r.destinationAddress) ??
    "—";

  const pk = pick(r.pickup, r.pickupLocation, r.origin, r.from);
  const dp = pick(r.dropoff, r.dropoffLocation, r.destination, r.to);
  const pickupCoords =
    coordsOf(pk, ["lat", "latitude"], ["lng", "lon", "longitude"]) ??
    coordsOf(
      r,
      ["pickupLat", "pickupLatitude", "originLat"],
      ["pickupLng", "pickupLongitude", "originLng"],
    );
  const dropoffCoords =
    coordsOf(dp, ["lat", "latitude"], ["lng", "lon", "longitude"]) ??
    coordsOf(
      r,
      ["dropoffLat", "dropoffLatitude", "destLat", "destinationLat"],
      ["dropoffLng", "dropoffLongitude", "destLng", "destinationLng"],
    );

  const short = (a: string) => (a === "—" ? a : a.split(",")[0]);

  return {
    id: pick(r.id, r._id, r.rideId),
    status: pick(r.status, r.state),
    fare: num(
      pick(
        r.fare,
        r.estimatedFare,
        r.totalFare,
        r.price,
        r.amount,
        r.pricing?.total,
      ),
    ),
    // Backend ride fields: systemPrice, riderOfferPrice, pricingMode, serviceTier, requiresXl.
    riderOffer: num(
      pick(r.riderOfferPrice, r.riderOffer, r.offeredFare, r.proposedFare, r.negotiation?.riderOffer),
    ),
    systemPrice: num(pick(r.systemPrice, r.systemFare, r.pricing?.systemPrice, r.pricing?.total)),
    requestedCategory: pick(r.serviceTier, r.requestedTier, r.rideTier, r.rideType),
    extraLarge: !!pick(r.requiresXl, r.extraLarge, r.isExtraLarge, false),
    tip: num(pick(r.tip, r.tipAmount)),
    currency: pick(r.currency, "NGN") as string,
    passengerName: name,
    passengerInitials:
      name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w: string) => w[0]?.toUpperCase())
        .join("") || "P",
    passengerRating: num(
      pick(pax.rating, pax.averageRating, r.passengerRating),
    ),
    passengerPhone: pick(
      pax.phoneNumber,
      pax.phone,
      r.passengerPhone,
      r.riderPhone,
    ),
    passengerPhoto:
      typeof photo === "string"
        ? photo
        : pick(photo?.url, photo?.secure_url, photo?.src),
    passengerTrips: num(
      pick(pax.totalRides, pax.completedRides, pax.tripsCompleted),
    ),
    pickupAddress,
    dropoffAddress,
    pickupCoords,
    dropoffCoords,
    pickupShort: short(pickupAddress),
    dropoffShort: short(dropoffAddress),
    distanceToPickup: km(
      pick(r.pickupDistance, r.distanceToPickup, r.driverDistance),
    ),
    durationToPickup: mins(
      pick(r.pickupEta, r.etaToPickup, r.driverEta, r.etaMinutes),
    ),
    tripDistance:
      km(
        pick(
          r.distance,
          r.distanceKm,
          r.estimatedDistance,
          r.tripDistance,
          r.actualDistance,
          r.finalDistance,
          r.totalDistance,
          r.distanceMeters,
          r.distanceInMeters,
          r.estimatedDistanceKm,
          r.estimatedDistanceMeters,
          r.actualDistanceKm,
          r.route?.distance,
          r.route?.distanceMeters,
          r.route?.distanceKm,
          r.pricing?.distance,
          r.pricing?.distanceKm,
          r.estimate?.distance,
          r.estimate?.distanceKm,
          r.fareEstimate?.distanceKm,
          r.metrics?.distance,
          r.trip?.distance,
        ),
      ) ?? straightLineKm(pickupCoords, dropoffCoords),
    tripDuration: mins(
      pick(r.duration, r.durationMinutes, r.estimatedDuration, r.tripDuration),
    ),
  };
}

export const naira = (n?: number) =>
  n === undefined
    ? "—"
    : `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;

/** Which screen step a ride's backend status corresponds to. */
export function stepForStatus(s?: string) {
  switch (s) {
    case "driver_en_route":
      return "details";
    case "driver_arrived":
      return "notified";
    case "ride_started":
    case "ride_in_progress":
      return "dropoff";
    case "ride_completed":
    case "payment_pending":
    case "paid":
      return "confirm";
    default:
      return "request";
  }
}

export const ACTIVE_STATUSES = [
  "driver_assigned",
  "driver_en_route",
  "driver_arrived",
  "ride_started",
  "ride_in_progress",
] as const;

/** Reads GET /eta whatever it nests under; returns display strings. */
export function mapEta(raw: any): { duration?: string; distance?: string } {
  const r = raw?.data ?? raw ?? {};
  const secs = num(pick(r.durationSeconds, r.etaSeconds, r.duration?.value));
  const durRaw = pick(
    r.etaMinutes,
    r.durationMinutes,
    r.eta,
    r.duration,
    r.durationText,
  );
  const distRaw = pick(
    r.distanceMeters,
    r.distanceKm,
    r.distance?.value,
    r.distance,
    r.distanceText,
  );
  return {
    duration:
      secs !== undefined
        ? `${Math.max(1, Math.round(secs / 60))} min`
        : typeof durRaw === "string" && isNaN(Number(durRaw))
          ? durRaw
          : mins(durRaw),
    distance:
      typeof distRaw === "string" && isNaN(Number(distRaw))
        ? distRaw
        : km(distRaw),
  };
}
