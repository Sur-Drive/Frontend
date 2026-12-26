import {
  ArrowUpDown,
  ChevronLeft,
  Crosshair,
  MapPin,
  Plus,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  useState,
  type ReactNode,
} from "react";

import { motion } from "framer-motion";

import {
  usePassengerRide,
} from "../../../../context/PassengerRideContext";

import {
  useRideV2,
} from "../RideV2Context";

import AddStopSheet from "../../../../components/passenger/ride/AddStopSheet";

import PassengerMap from "../../../../components/passenger/ride/PassengerMap";

import type {
  Coordinates,
} from "../../../../types/passengerRide";

import type {
  TrackingPoint,
} from "../../../../lib/passenger/rideTracking";

import type {
  DriverCarPosition,
} from "../../../../hooks/passenger/useLiveDriverCar";

import {
  RIDE_V2_BASE,
} from "../rideV2.config";
import { getEstimateKey } from "../rideV2.utils";

interface RideLayoutProps {
  children: ReactNode;
  footer?: ReactNode;

  showRouteCard?: boolean;
  mapHeight?: number;
  map?: ReactNode;

  backTo?: string;
  editableRoute?: boolean;
  disableBack?: boolean;

  userLocation?: Coordinates | null;
  mapCenter?: Coordinates;

  routePoints?: TrackingPoint[];

  driverCar?: DriverCarPosition | null;

  trackDriver?: boolean;
  animateRoute?: boolean;
  fitRoute?: boolean;

  zoom?: number;
}

export default function RideLayout({
  children,
  footer,

  showRouteCard = true,
  mapHeight = 250,
  map,

  backTo,
  editableRoute = true,
  disableBack = false,

  userLocation = null,
  mapCenter,

  routePoints,
  driverCar = null,

  trackDriver = false,
  animateRoute = false,
  fitRoute = true,

  zoom = 15,
}: RideLayoutProps) {
  const navigate = useNavigate();

  const {
    ride,
    swapLocations,
    addStop,
  } = usePassengerRide();

  const {
    booking,
    clearEstimate,
  } = useRideV2();

  const [addStopOpen, setAddStopOpen] =
    useState(false);

  const hasActiveRide = Boolean(
    booking.rideId || ride.rideId,
  );

  const canEditRoute =
    editableRoute && !hasActiveRide;

 const center =
  mapCenter ??
  driverCar ??
  ride.pickup?.coordinates ??
  userLocation ??
  ride.destination?.coordinates ??
  null;

    const currentEstimateKey =
  getEstimateKey(ride, booking);

const hasValidEstimate =
  booking.tier?.estimateKey ===
  currentEstimateKey;

const resolvedRoutePoints =
  routePoints ??
  (
    !hasActiveRide &&
    hasValidEstimate
      ? booking.tier?.routePoints
      : undefined
  );

  const handleBack = () => {
    if (disableBack || hasActiveRide) {
      return;
    }

    if (backTo) {
      navigate(backTo);
      return;
    }

    navigate(-1);
  };

  const handleEditRoute = () => {
    if (!canEditRoute) return;

    navigate(`${RIDE_V2_BASE}/book`);
  };

  const handleSwap = () => {
    if (!canEditRoute) return;

    swapLocations();
    clearEstimate();

    navigate(`${RIDE_V2_BASE}/category`);
  };

  return (
    <div
      className="
        font-outfit min-h-[100dvh]
        bg-[#F3F3F4] text-[#29272C]
      "
    >
      <main
        className="
          relative mx-auto flex
          min-h-[100dvh] w-full
          max-w-[540px] flex-col
          overflow-hidden bg-white
        "
      >
        {/* ======================================
            MAP AREA
        ====================================== */}

        <div
          style={{ minHeight: mapHeight }}
          className="
            relative shrink-0
            overflow-hidden bg-[#EFEFEF]
          "
        >
          <div className="absolute inset-0">
            {map ?? (
              center ? (
                <PassengerMap
                  center={center}
                  userLocation={userLocation}
                  pickup={ride.pickup}
                  destination={ride.destination}
                  zoom={zoom}
                  interactive
                  followMode={false}
                  routePoints={resolvedRoutePoints}
                  animateRoute={animateRoute}
                  fitRoute={fitRoute && !trackDriver}
                  driverCar={driverCar}
                  trackDriver={trackDriver}
                />
              ) : (
                <div
                  className="
                    flex h-full w-full
                    items-center justify-center
                    bg-[#F1EFF4]
                  "
                >
                  <div className="text-center">
                    <MapPin
                      size={28}
                      className="
                        mx-auto mb-2
                        text-[#A69BB5]
                      "
                    />

                    <p className="text-xs text-[#817993]">
                      Select a location to view your map
                    </p>
                  </div>
                </div>
              )
            )}
          </div>

          {/* ======================================
              MAP CONTROLS
          ====================================== */}

          <div
            className="
              pointer-events-none relative z-10
              flex items-center justify-between
              px-5
              pt-[calc(16px+env(safe-area-inset-top))]
            "
          >
            {!disableBack && !hasActiveRide ? (
              <button
                type="button"
                aria-label="Go back"
                onClick={handleBack}
                className="flex items-center justify-center bg-white rounded-full shadow-sm pointer-events-auto h-11 w-11"
              >
                <ChevronLeft size={22} />
              </button>
            ) : (
              <div />
            )}

            <span
              className="
                flex items-center gap-2
                rounded-full bg-white
                px-3 py-2.5
                text-xs font-medium
                shadow-sm
              "
            >
              <Crosshair size={17} />

              Location
            </span>
          </div>

          {/* ======================================
              ROUTE CARD
          ====================================== */}

          {showRouteCard && (
            <div
              className="
                relative z-10 mx-5
                mb-7 mt-4 rounded-[16px]
                bg-white p-4
                shadow-[0_5px_25px_rgba(0,0,0,0.04)]
              "
            >
              {/* PICKUP */}

              <div className="relative flex gap-3">
                <div
                  className="
                    absolute left-[7px]
                    top-4 h-[55px]
                    border-l border-dashed
                    border-[#BEBBC3]
                  "
                />

                <MapPin
                  size={16}
                  className="
                    mt-1 shrink-0
                    text-[#DDBB4D]
                  "
                  fill="#DDBB4D"
                  stroke="white"
                />

                <button
                  type="button"
                  disabled={!canEditRoute}
                  onClick={handleEditRoute}
                  className="flex-1 min-w-0 text-left "
                >
                  <p className="text-xs text-[#A6A3AA]">
                    Pickup Location
                  </p>

                  <p
                    className="mt-1 text-sm font-medium truncate "
                  >
                    {ride.pickup?.label ??
                      "Choose pickup"}
                  </p>
                </button>

                {canEditRoute && (
                  <button
                    type="button"
                    aria-label="Add stop"
                    onClick={() =>
                      setAddStopOpen(true)
                    }
                    className="flex items-center justify-center bg-white rounded-full shadow-sm h-9 w-9"
                  >
                    <Plus size={18} />
                  </button>
                )}
              </div>

              <div
                className="
                  my-3 ml-7 border-t
                  border-[#F2F1F3]
                "
              />

              {/* DESTINATION */}

              <div className="flex items-center gap-3">
                <MapPin
                  size={16}
                  className="
                    shrink-0 text-[#6E43A3]
                  "
                  fill="#6E43A3"
                  stroke="white"
                />

                <button
                  type="button"
                  disabled={!canEditRoute}
                  onClick={handleEditRoute}
                  className="flex-1 min-w-0 text-left "
                >
                  <p className="text-xs text-[#A6A3AA]">
                    Dropoff Location
                  </p>

                  <p
                    className="mt-1 text-sm font-medium truncate "
                  >
                    {ride.destination?.label ??
                      "Choose destination"}
                  </p>
                </button>

                {canEditRoute && (
                  <button
                    type="button"
                    aria-label="Swap locations"
                    onClick={handleSwap}
                    className="flex items-center justify-center bg-white rounded-full shadow-sm h-9 w-9"
                  >
                    <ArrowUpDown size={16} />
                  </button>
                )}
              </div>

              {/* STOPS */}

              {ride.stops.length > 0 && (
                <div className="pt-3 mt-3 border-t">
                  {ride.stops.map(
                    (stop, index) => (
                      <p
                        key={stop.id}
                        className="
                          truncate py-1
                          text-xs text-[#77717D]
                        "
                      >
                        Stop {index + 1}:{" "}
                        {stop.label}
                      </p>
                    ),
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ======================================
            BOTTOM SHEET
        ====================================== */}

        <motion.section
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="
            relative z-20 -mt-5
            flex flex-1 flex-col
            rounded-t-[28px] bg-white
            px-5
            pb-[calc(20px+env(safe-area-inset-bottom))]
          "
        >
          <div
            className="
              mx-auto mb-6 mt-3
              h-1 w-12 rounded-full
              bg-[#C6C3D0]
            "
          />

          <div className="flex-1">
            {children}
          </div>

          {footer && (
            <div className="mt-5 space-y-3">
              {footer}
            </div>
          )}
        </motion.section>

        {/* ======================================
            ADD STOP SHEET
        ====================================== */}

        {canEditRoute && (
          <AddStopSheet
            open={addStopOpen}
            onClose={() =>
              setAddStopOpen(false)
            }
            onAdd={(location) => {
              addStop({
                ...location,
                id: crypto.randomUUID(),
              });

              clearEstimate();

              setAddStopOpen(false);

              navigate(
                `${RIDE_V2_BASE}/book`,
              );
            }}
          />
        )}
      </main>
    </div>
  );
}

