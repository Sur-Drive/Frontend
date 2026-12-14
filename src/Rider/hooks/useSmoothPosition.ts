import { useEffect, useRef, useState } from "react";

export interface SmoothPos {
  lat: number;
  lng: number;
  /** compass degrees, 0 = north, whole numbers */
  heading: number;
}

type Target = { lat: number; lng: number; heading?: number } | null;

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

function metersBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function bearing(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const y = Math.sin(toRad(b.lng - a.lng)) * Math.cos(toRad(b.lat));
  const x =
    Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
    Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lng - a.lng));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/** Signed shortest turn from a to b, in degrees (-180..180). */
const turn = (a: number, b: number) => ((b - a + 540) % 360) - 180;

/**
 * GPS gives a new fix about once a second, so a marker placed straight from it
 * "teleports". This glides the marker from where it is now to the new fix, and
 * turns the car to face the direction of travel (GPS heading when the phone
 * reports one, otherwise the bearing between the last two fixes).
 *
 * It only runs requestAnimationFrame while a glide is in progress, so a parked
 * driver costs nothing.
 */
export function useSmoothPosition(target: Target, durationMs = 1000): SmoothPos | null {
  const [pos, setPos] = useState<SmoothPos | null>(null);
  const cur = useRef<SmoothPos | null>(null); // what is on screen right now
  const lastTarget = useRef<{ lat: number; lng: number } | null>(null);
  const goalHeading = useRef(0);
  const raf = useRef<number | null>(null);

  const lat = target?.lat;
  const lng = target?.lng;
  const gpsHeading = target?.heading;

  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    const goal = { lat, lng };

    // Work out which way the car should face.
    const prev = lastTarget.current;
    if (typeof gpsHeading === "number" && isFinite(gpsHeading)) {
      goalHeading.current = gpsHeading;
    } else if (prev && metersBetween(prev, goal) > 4) {
      goalHeading.current = bearing(prev, goal);
    }
    lastTarget.current = goal;

    // First fix, or a big jump (e.g. IP guess -> real GPS): show it at once.
    if (!cur.current || metersBetween(cur.current, goal) > 800) {
      cur.current = { ...goal, heading: Math.round(goalHeading.current) };
      setPos(cur.current);
      return;
    }

    const from = { ...cur.current };
    const startHeading = from.heading;
    const turnBy = turn(startHeading, goalHeading.current);
    const t0 = performance.now();
    if (raf.current) cancelAnimationFrame(raf.current);

    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - t0) / durationMs)); // rAF time can be a hair before t0
      const e = 1 - Math.pow(1 - t, 3); // ease-out
      const next: SmoothPos = {
        lat: from.lat + (goal.lat - from.lat) * e,
        lng: from.lng + (goal.lng - from.lng) * e,
        heading: Math.round((startHeading + turnBy * e + 360) % 360),
      };
      cur.current = next;
      setPos(next);
      raf.current = t < 1 ? requestAnimationFrame(step) : null;
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = null;
    };
  }, [lat, lng, gpsHeading, durationMs]);

  return pos;
}
