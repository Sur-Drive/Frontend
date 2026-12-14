import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import LazyGoogleMap from "../../components/map/LazyGoogleMap";
import type { MapMarkerSpec } from "../../components/map/GoogleMapView";
import {
  destinationPinHtml,
  DESTINATION_PIN_ANCHOR,
} from "../../components/map/mapMarkerIcons";
import { useCurrentLocation } from "../../hooks/useCurrentLocation";
import { useDriverLiveLocation } from "../hooks/useDriverLiveLocation";
import { useSmoothPosition } from "../hooks/useSmoothPosition";
import {
  driverCarPinHtml,
  driverRadarHtml,
  DRIVER_CAR_ANCHOR,
  DRIVER_RADAR_ANCHOR,
} from "../lib/driverMarker";
import RecenterButton from "./RecenterButton";

/**
 * Real Google Map for the driver screens. The driver is drawn as a car that
 * glides along as the GPS updates and turns to face the way they are driving.
 * While `waiting` (online, no ride yet) a purple radar pulses around the car.
 * The camera follows the car until the driver drags the map; a button brings
 * it back. Overlays such as the TopBar are passed as children.
 */
export default function RiderMap({
  children,
  zoom = 16,
  focus,
  waiting = false,
}: {
  children?: ReactNode;
  zoom?: number;
  /** A searched place: the map centers on it and drops a pin there. */
  focus?: { lat: number; lng: number } | null;
  /** Show the radar animation around the car (driver is online and waiting for rides). */
  waiting?: boolean;
}) {
  const { coords: firstFix, error } = useCurrentLocation();
  const live = useDriverLiveLocation();
  const coords = live ?? firstFix;

  const me = useSmoothPosition(
    coords
      ? {
          lat: coords.latitude,
          lng: coords.longitude,
          heading: live?.heading,
        }
      : null,
  );

  // The map is created once, centred on where the driver first appeared.
  // After that the camera is moved by the follow effect below.
  const initialCenter = useRef<{ lat: number; lng: number } | null>(null);
  if (!initialCenter.current && coords) {
    initialCenter.current = { lat: coords.latitude, lng: coords.longitude };
  }

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [following, setFollowing] = useState(true);

  // Dragging the map = "let me look around": stop following.
  useEffect(() => {
    if (!map) return;
    const l = map.addListener("dragstart", () => setFollowing(false));
    return () => l.remove();
  }, [map]);

  // A searched place takes the camera; clearing the search returns to the car.
  useEffect(() => {
    setFollowing(!focus);
  }, [focus]);

  // Follow the car (setCenter every animation frame = smooth glide).
  useEffect(() => {
    if (!map || !following || !me) return;
    map.setCenter({ lat: me.lat, lng: me.lng });
  }, [map, following, me?.lat, me?.lng]);

  const markers = useMemo<MapMarkerSpec[]>(() => {
    const list: MapMarkerSpec[] = [];
    if (me && waiting) {
      list.push({
        id: "__driver_radar__",
        lat: me.lat,
        lng: me.lng,
        html: driverRadarHtml,
        anchor: DRIVER_RADAR_ANCHOR,
      });
    }
    if (me) {
      list.push({
        id: "__driver_location__",
        lat: me.lat,
        lng: me.lng,
        html: driverCarPinHtml(me.heading),
        anchor: DRIVER_CAR_ANCHOR,
      });
    }
    if (focus) {
      list.push({
        id: "__searched_place__",
        lat: focus.lat,
        lng: focus.lng,
        html: destinationPinHtml(),
        anchor: DESTINATION_PIN_ANCHOR,
      });
    }
    return list;
  }, [me, waiting, focus]);

  const recenter = () => {
    if (map && me) {
      map.setZoom(Math.max(map.getZoom() ?? zoom, zoom));
      map.setCenter({ lat: me.lat, lng: me.lng });
    }
    setFollowing(true);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-gray-100">
      {coords && initialCenter.current ? (
        <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>
          <LazyGoogleMap
            center={focus ?? initialCenter.current}
            zoom={zoom}
            markers={markers}
            onReady={setMap}
          />
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#6E43A3] border-t-transparent" />
          <p className="text-sm font-medium text-gray-600">
            Getting your location...
          </p>
        </div>
      )}

      {error && coords && (
        <div className="absolute left-1/2 top-[calc(env(safe-area-inset-top,0px)+72px)] z-10 -translate-x-1/2 rounded-xl bg-white px-3 py-2 text-xs font-medium text-gray-600 shadow-md">
          {error}
        </div>
      )}

      {coords && !following && (
        <RecenterButton
          onClick={recenter}
          className="absolute bottom-4 right-4 z-20"
        />
      )}

      {/* Overlays (TopBar, Go Offline pill) must sit above the map. */}
      <div className="pointer-events-none absolute inset-0 z-20 [&>*]:pointer-events-auto">
        {children}
      </div>
    </div>
  );
}
