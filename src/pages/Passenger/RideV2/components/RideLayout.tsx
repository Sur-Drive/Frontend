import {
  ArrowUpDown,
  ChevronLeft,
  Crosshair,
  MapPin,
  Plus,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  useState,
  type ReactNode,
} from "react";

import { motion } from "framer-motion";

import {
  usePassengerRide,
} from "../../../../context/PassengerRideContext";

import AddStopSheet from "../../../../components/passenger/ride/AddStopSheet";

import {
  RIDE_V2_BASE,
} from "../rideV2.config";

interface RideLayoutProps {
  children: ReactNode;
  footer?: ReactNode;
  showRouteCard?: boolean;
  mapHeight?: number;
  map?: ReactNode;
  backTo?: string;
  editableRoute?: boolean;
}

export default function RideLayout({
  children,
  footer,
  showRouteCard = true,
  mapHeight = 250,
  map,
  backTo,
  editableRoute = true,
}: RideLayoutProps) {
  const navigate = useNavigate();

  const {
    ride,
    swapLocations,
    addStop,
  } = usePassengerRide();

  const [addStopOpen, setAddStopOpen] =
    useState(false);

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
        {/* MAP AREA */}

        <div
          style={{
            minHeight: mapHeight,
          }}
          className="
            relative shrink-0
            overflow-hidden bg-[#EFEFEF]
          "
        >
          <div className="absolute inset-0">
            {map ?? <PreviewMap />}
          </div>

          {/* MAP CONTROLS */}

          <div
            className="
              relative z-10 flex
              items-center justify-between
              px-5 pt-[calc(16px+env(safe-area-inset-top))]
            "
          >
            <button
              type="button"
              aria-label="Go back"
              onClick={() =>
                backTo
                  ? navigate(backTo)
                  : navigate(-1)
              }
              className="flex items-center justify-center bg-white rounded-full shadow-sm  h-11 w-11"
            >
              <ChevronLeft size={22} />
            </button>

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

          {/* ROUTE CARD */}

          {showRouteCard && (
            <div
              className="
                relative z-10 mx-5
                mb-7 mt-4 rounded-[16px]
                bg-white p-4
                shadow-[0_5px_25px_rgba(0,0,0,0.04)]
              "
            >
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
                  className="mt-1 shrink-0 text-[#DDBB4D]"
                  fill="#DDBB4D"
                  stroke="white"
                />

                <button
                  type="button"
                  disabled={!editableRoute}
                  onClick={() =>
                    navigate(
                      `${RIDE_V2_BASE}/book`,
                    )
                  }
                  className="flex-1 min-w-0 text-left"
                >
                  <p className="text-xs text-[#A6A3AA]">
                    Pickup Location
                  </p>

                  <p className="mt-1 text-sm font-medium truncate">
                    {ride.pickup?.label ??
                      "Choose pickup"}
                  </p>
                </button>

                {editableRoute && (
                  <button
                    type="button"
                    aria-label="Add stop"
                    onClick={() =>
                      setAddStopOpen(true)
                    }
                    className="flex items-center justify-center bg-white rounded-full shadow-sm  h-9 w-9"
                  >
                    <Plus size={18} />
                  </button>
                )}
              </div>

              <div className="my-3 ml-7 border-t border-[#F2F1F3]" />

              <div className="flex items-center gap-3">
                <MapPin
                  size={16}
                  className="shrink-0 text-[#6E43A3]"
                  fill="#6E43A3"
                  stroke="white"
                />

                <button
                  type="button"
                  disabled={!editableRoute}
                  onClick={() =>
                    navigate(
                      `${RIDE_V2_BASE}/book`,
                    )
                  }
                  className="flex-1 min-w-0 text-left"
                >
                  <p className="text-xs text-[#A6A3AA]">
                    Dropoff Location
                  </p>

                  <p className="mt-1 text-sm font-medium truncate">
                    {ride.destination?.label ??
                      "Choose destination"}
                  </p>
                </button>

                {editableRoute && (
                  <button
                    type="button"
                    aria-label="Swap locations"
                    onClick={() => {
                      swapLocations();

                      navigate(
                        `${RIDE_V2_BASE}/category`,
                      );
                    }}
                    className="flex items-center justify-center rounded-full shadow-sm  h-9 w-9"
                  >
                    <ArrowUpDown size={16} />
                  </button>
                )}
              </div>

              {ride.stops.length > 0 && (
                <div className="pt-3 mt-3 border-t">
                  {ride.stops.map(
                    (stop, index) => (
                      <p
                        key={stop.id}
                        className="truncate py-1 text-xs text-[#77717D]"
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

        {/* BOTTOM SHEET */}

        <motion.section
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="
            relative z-20 -mt-5
            flex flex-1 flex-col
            rounded-t-[28px] bg-white
            px-5 pb-[calc(20px+env(safe-area-inset-bottom))]
          "
        >
          <div className="mx-auto mb-6 mt-3 h-1 w-12 rounded-full bg-[#C6C3D0]" />

          <div className="flex-1">
            {children}
          </div>

          {footer && (
            <div className="mt-5 space-y-3">
              {footer}
            </div>
          )}
        </motion.section>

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

            setAddStopOpen(false);

            navigate(
              `${RIDE_V2_BASE}/category`,
            );
          }}
        />
      </main>
    </div>
  );
}

function PreviewMap() {
  return (
    <svg
      viewBox="0 0 400 450"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
      aria-label="Illustrative map preview"
    >
      <defs>
        <pattern
          id="ride-v2-map-grid"
          width="85"
          height="90"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-8)"
        >
          <rect
            width="85"
            height="90"
            fill="#ECECEC"
          />

          <path
            d="M0 15H85 M20 0V90 M0 65H85"
            stroke="#FFFFFF"
            strokeWidth="8"
          />

          <path
            d="M50 0V90 M0 40H85"
            stroke="#F8F8F8"
            strokeWidth="4"
          />
        </pattern>
      </defs>

      <rect
        width="400"
        height="450"
        fill="url(#ride-v2-map-grid)"
      />

      <path
        d="M160 430V300Q160 285 180 285H265"
        fill="none"
        stroke="#6E43A3"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <circle
        cx="265"
        cy="285"
        r="17"
        fill="#6E43A3"
        opacity="0.12"
      />

      <circle
        cx="265"
        cy="285"
        r="6"
        fill="#6E43A3"
      />
    </svg>
  );
}