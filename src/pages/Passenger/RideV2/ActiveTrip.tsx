import {
  ShieldAlert,
  LoaderCircle,
  ChevronRight,
} from "lucide-react";

import { useState } from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";
import JourneyStatus from "./components/JourneyStatus";

import {
  RideButton,
  SectionHeading,
} from "./components/RideUI";

import {
  DriverDetailsCard,
  PriceRow,
} from "./components/RideScreens";

import {
  RIDE_V2_BASE,
  formatMoney,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  useActiveRideV2,
} from "../../../hooks/passenger/rideV2/useActiveRideV2";

import {
  useRideV2Driver,
} from "../../../hooks/passenger/rideV2/useRideV2Driver";

import {
  useRideV2Journey,
} from "../../../hooks/passenger/rideV2/useRideV2Journey";

import ShareRideSheet from "../../../components/passenger/ride/ShareRideSheet";

export default function ActiveTrip() {
  const navigate = useNavigate();

  const { booking } = useRideV2();

  const { ride } = usePassengerRide();

  const [shareOpen, setShareOpen] =
    useState(false);

  /* =======================================================
     AUTHENTICATION
  ======================================================= */

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem(
          "passenger_access_token",
        )
      : null;

  /* =======================================================
     ACTIVE RIDE LIFECYCLE
  ======================================================= */

  const {
    rideId,
    backendRide,
    error,
    connected,
    refresh,
  } = useActiveRideV2();

  /* =======================================================
     DRIVER DETAILS
  ======================================================= */

  const {
    driver,
    passengerDriver,
    loading: driverLoading,
    error: driverError,
  } = useRideV2Driver(
    rideId,
    backendRide,
  );

  /* =======================================================
     LIVE DRIVER JOURNEY

     During an active trip, the destination
     is the passenger's final dropoff location.
  ======================================================= */

  const journey = useRideV2Journey({
    rideId,
    backendRide,
    token,
    phase: "in-trip",
  });

  /* =======================================================
     FARE
  ======================================================= */

  const fare =
    backendRide?.effectivePrice ??
    (
      booking.agreedPrice > 0
        ? booking.agreedPrice
        : null
    );

  /* =======================================================
     ROUTE PROTECTION
  ======================================================= */

  if (!rideId) {
    return (
      <Navigate
        to="/passenger/home"
        replace
      />
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <>
      <RideLayout
        mapHeight={400}
        editableRoute={false}
        disableBack
        showRouteCard={false}
        mapCenter={journey.mapCenter}
        driverCar={journey.car}
        trackDriver={journey.hasLiveLocation}
        fitRoute={!journey.hasLiveLocation}
        animateRoute={false}
        zoom={16}
        footer={
          <RideButton
            variant="danger"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/emergency`,
              )
            }
          >
            <ShieldAlert
              size={18}
              className="mr-2"
            />

            Emergency Assistance
          </RideButton>
        }
      >
        {/* ===============================================
            TRIP HEADING
        =============================================== */}

        <SectionHeading
          title="Trip in Progress"
          description="You're on your way to your destination."
        />

        {/* ===============================================
            LIVE JOURNEY STATUS
        =============================================== */}

        <JourneyStatus
          status={journey.trackingStatus}
          eta={journey.etaLabel}
          distance={journey.distanceLabel}
          error={journey.error}
          inTrip
        />

        {/* ===============================================
            DRIVER DETAILS
        =============================================== */}

        <div className="mt-4">
          {driver ? (
            <DriverDetailsCard
              driver={driver}
              tier={booking.tier?.name}
            />
          ) : (
            <div
              className="flex items-center justify-center gap-2 p-5 bg-white shadow-sm rounded-2xl"
            >
              {driverLoading && (
                <LoaderCircle
                  size={18}
                  className="
                    animate-spin
                    text-[#6E43A3]
                  "
                />
              )}

              <p className="text-sm text-[#817993]">
                {driverLoading
                  ? "Loading driver details..."
                  : driverError
                    ? "Unable to load driver details."
                    : "Driver details unavailable."}
              </p>
            </div>
          )}
        </div>

        {/* ===============================================
            DESTINATION
        =============================================== */}

        {ride.destination && (
          <div
            className="
              mt-4 rounded-xl
              border border-[#F0EDF3]
              bg-white p-4
            "
          >
            <p className="text-xs text-[#817993]">
              Your destination
            </p>

            <p
              className="
                mt-1 text-sm font-semibold
                text-[#29272C]
              "
            >
              {ride.destination.label}
            </p>
          </div>
        )}

        {/* ===============================================
            AGREED FARE
        =============================================== */}

        <div
          className="p-3 mt-5 bg-white shadow-sm rounded-xl"
        >
          <PriceRow
            label="Agreed fare"
            value={
              fare !== null
                ? formatMoney(fare)
                : "Updating..."
            }
            highlighted
          />
        </div>

        {/* ===============================================
            SHARE TRIP
        =============================================== */}

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="
            mt-4 flex w-full
            items-center justify-between
            rounded-xl bg-white p-4
            text-sm font-medium shadow-sm
            transition-colors
            hover:bg-[#FAF8FC]
            active:scale-[0.99]
          "
        >
          Share Trip Live Status

          <ChevronRight
            size={17}
            className="text-[#817993]"
          />
        </button>

        {/* ===============================================
            LIFECYCLE CONNECTION STATUS
        =============================================== */}

        <div
          className="flex items-center justify-center gap-2 mt-4 "
        >
          <span
            className={`
              h-2 w-2 rounded-full
              ${
                connected
                  ? "bg-green-500"
                  : "bg-amber-500"
              }
            `}
          />

          <p className="text-xs text-[#817993]">
            {connected
              ? "Live trip updates connected"
              : "Checking trip status automatically"}
          </p>
        </div>

        {/* ===============================================
            AUTHENTICATION WARNING
        =============================================== */}

        {!token && (
          <div
            className="p-3 mt-4 text-xs rounded-xl bg-amber-50 text-amber-700"
          >
            Live driver tracking is unavailable
            because your passenger session token
            could not be found.
          </div>
        )}

        {/* ===============================================
            LIFECYCLE ERROR
        =============================================== */}

        {error && (
          <div
            role="alert"
            className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50"
          >
            {error}

            <button
              type="button"
              onClick={() => void refresh()}
              className="block mt-2 font-semibold"
            >
              Refresh trip status
            </button>
          </div>
        )}
      </RideLayout>

      {/* ===============================================
          SHARE RIDE SHEET
      =============================================== */}

      <ShareRideSheet
        key={rideId}
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        rideId={rideId}
        driver={passengerDriver}
        pickup={ride.pickup}
        destination={ride.destination}
        eta={journey.etaLabel}
      />
    </>
  );
}


// import {
//   ShieldAlert,
// } from "lucide-react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
//   SectionHeading,
// } from "./components/RideUI";

// import {
//   DriverDetailsCard,
//   PriceRow,
// } from "./components/RideScreens";

// import {
//   RIDE_V2_BASE,
//   formatMoney,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// export default function ActiveTrip() {
//   const navigate = useNavigate();

//   const {
//     booking,
//     updateBooking,
//   } = useRideV2();

//   return (
//     <RideLayout
//       mapHeight={400}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/active-trip`}
//       footer={
//         <>
//           <RideButton
//             variant="outline"
//             onClick={() => {
//               updateBooking({
//                 status: "completed",
//               });

//               navigate(
//                 `${RIDE_V2_BASE}/completed`,
//                 { replace: true },
//               );
//             }}
//           >
//             Simulate Trip Completion
//           </RideButton>

//           <RideButton
//             variant="danger"
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/emergency`,
//               )
//             }
//           >
//             <ShieldAlert
//               size={18}
//               className="mr-2"
//             />

//             Emergency Assistance
//           </RideButton>
//         </>
//       }
//     >
//       <SectionHeading
//         title="Trip in Progress"
//         description="You're on your way to your destination."
//       />

//       {booking.driver && (
//         <DriverDetailsCard
//           driver={booking.driver}
//           tier={booking.tier?.name}
//         />
//       )}

//       <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
//         <PriceRow
//           label="Agreed fare"
//           value={formatMoney(
//             booking.agreedPrice,
//           )}
//           highlighted
//         />
//       </div>
//     </RideLayout>
//   );
// }