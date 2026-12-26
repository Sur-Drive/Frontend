import {
  useEffect,
  useRef,
  useState,
} from "react";

interface Coordinates {
  lat: number;
  lng: number;
}

interface VehiclePosition extends Coordinates {
  heading: number;
}

function getBearing(
  from: Coordinates,
  to: Coordinates,
) {
  const rad = Math.PI / 180;

  const lat1 = from.lat * rad;
  const lat2 = to.lat * rad;

  const deltaLng =
    (to.lng - from.lng) * rad;

  const y =
    Math.sin(deltaLng) *
    Math.cos(lat2);

  const x =
    Math.cos(lat1) *
      Math.sin(lat2) -
    Math.sin(lat1) *
      Math.cos(lat2) *
      Math.cos(deltaLng);

  return (
    (Math.atan2(y, x) / rad + 360) %
    360
  );
}

export function useAnimatedVehiclePosition(
  target: Coordinates | null,
  duration = 1000,
) {
  const [position, setPosition] =
    useState<VehiclePosition | null>(
      null,
    );

  const currentRef =
    useRef<VehiclePosition | null>(null);

  const lat = target?.lat;
  const lng = target?.lng;

  useEffect(() => {
    if (
      lat === undefined ||
      lng === undefined ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      Math.abs(lat) > 90 ||
      Math.abs(lng) > 180
    ) {
      currentRef.current = null;
      setPosition(null);

      return;
    }

    const destination = { lat, lng };

    if (!currentRef.current) {
      const initial = {
        ...destination,
        heading: 0,
      };

      currentRef.current = initial;
      setPosition(initial);

      return;
    }

    const from = currentRef.current;

    if (
      from.lat === lat &&
      from.lng === lng
    ) {
      return;
    }

    const heading = getBearing(
      from,
      destination,
    );

    const headingDelta =
      ((heading - from.heading + 540) %
        360) -
      180;

    const start = performance.now();

    let frameId = 0;

    function animate(now: number) {
      const progress = Math.min(
        (now - start) /
          Math.max(duration, 1),
        1,
      );

      const next = {
        lat:
          from.lat +
          (destination.lat - from.lat) *
            progress,

        lng:
          from.lng +
          (destination.lng - from.lng) *
            progress,

        heading:
          (
            from.heading +
            headingDelta * progress +
            360
          ) % 360,
      };

      currentRef.current = next;
      setPosition(next);

      if (progress < 1) {
        frameId =
          requestAnimationFrame(animate);
      }
    }

    frameId =
      requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [
    lat,
    lng,
    duration,
  ]);

  return position;
}