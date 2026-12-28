import { LoaderCircle } from "lucide-react";

import { Navigate } from "react-router-dom";

import RideLayout from "./components/RideLayout";
import JourneyStatus from "./components/JourneyStatus";

import {
  RideButton,
  SectionHeading,
  InfoBanner,
} from "./components/RideUI";

import {
  DriverDetailsCard,
} from "./components/RideScreens";

import {
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

import {
  useActiveRideV2,
} from "../../../hooks/passenger/rideV2/useActiveRideV2";

import {
  useRideV2Driver,
} from "../../../hooks/passenger/rideV2/useRideV2Driver";

import {
  useRideV2Journey,
} from "../../../hooks/passenger/rideV2/useRideV2Journey";

import CancelRideSheet from "../../../components/passenger/ride/CancelRideSheet";

export default function DriverEnRoute() {
  const { booking } = useRideV2();

  /* =======================================================
     PASSENGER AUTHENTICATION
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
    busy,
    error,
    refresh,
    cancelOpen,
    openCancel,
    closeCancel,
    confirmCancel,
  } = useActiveRideV2();

  /* =======================================================
     DRIVER DETAILS
  ======================================================= */

  const {
    driver,
    loading: driverLoading,
    error: driverError,
  } = useRideV2Driver(
    rideId,
    backendRide,
  );

  /* =======================================================
     LIVE DRIVER JOURNEY

     The driver is travelling towards the
     passenger's pickup location.
  ======================================================= */

  const journey = useRideV2Journey({
    rideId,
    backendRide,
    token,
    phase: "to-pickup",
  });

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
        mapHeight={380}
        editableRoute={false}
        disableBack
        backTo={`${RIDE_V2_BASE}/driver-assigned`}
        mapCenter={journey.mapCenter}
        driverCar={journey.car}
        trackDriver={journey.hasLiveLocation}
        fitRoute={!journey.hasLiveLocation}
        animateRoute={false}
        zoom={16}
        footer={
          <RideButton
            variant="danger"
            disabled={busy}
            onClick={openCancel}
          >
            {busy ? (
              <span className="flex items-center justify-center gap-2">
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

                Cancelling...
              </span>
            ) : (
              "Cancel Ride"
            )}
          </RideButton>
        }
      >
        {/* ===============================================
            PAGE HEADING
        =============================================== */}

        <SectionHeading
          title="Driver On the Way"
          description="Your driver is heading to your pickup location."
        />

        {/* ===============================================
            DRIVER DETAILS
        =============================================== */}

        {driver ? (
          <DriverDetailsCard
            driver={driver}
            tier={booking.tier?.name}
          />
        ) : (
          <div
            className="flex flex-col items-center justify-center gap-3 p-5 bg-white shadow-sm  rounded-2xl"
          >
            {driverLoading && (
              <LoaderCircle
                size={22}
                className="animate-spin text-[#6E43A3]"
              />
            )}

            <p className="text-sm text-[#817993]">
              {driverLoading
                ? "Loading driver details..."
                : driverError
                  ? "Unable to load driver details."
                  : "Driver details unavailable."}
            </p>

            {!driverLoading && (
              <button
                type="button"
                onClick={() => void refresh()}
                className="text-xs font-semibold text-[#6E43A3]"
              >
                Refresh ride details
              </button>
            )}
          </div>
        )}

        {/* ===============================================
            LIVE JOURNEY STATUS
        =============================================== */}

        <JourneyStatus
          status={journey.trackingStatus}
          eta={journey.etaLabel}
          distance={journey.distanceLabel}
          error={journey.error}
        />

        {/* ===============================================
            PICKUP INFORMATION
        =============================================== */}

        <div className="mt-4">
          <InfoBanner>
            Please be ready at your selected
            pickup location.
          </InfoBanner>
        </div>

        {/* ===============================================
            AUTHENTICATION WARNING
        =============================================== */}

        {!token && (
          <div
            className="p-3 mt-4 text-xs  rounded-xl bg-amber-50 text-amber-700"
          >
            Live driver tracking is temporarily
            unavailable because your passenger
            session token could not be found.
          </div>
        )}

        {/* ===============================================
            LIFECYCLE ERROR
        =============================================== */}

        {error && (
          <div
            role="alert"
            className="p-3 mt-4 text-sm text-red-700  rounded-xl bg-red-50"
          >
            {error}

            <button
              type="button"
              onClick={() => void refresh()}
              className="block mt-2 font-semibold"
            >
              Refresh ride status
            </button>
          </div>
        )}
      </RideLayout>

      {/* ===============================================
          CANCEL RIDE SHEET
      =============================================== */}

      <CancelRideSheet
        open={cancelOpen}
        onClose={closeCancel}
        onConfirm={confirmCancel}
      />
    </>
  );
}

// import {
//   useNavigate,
// } from "react-router-dom";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
//   SectionHeading,
//   InfoBanner,
// } from "./components/RideUI";

// import {
//   DriverDetailsCard,
// } from "./components/RideScreens";

// import {
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";
// import { useActiveRideV2 } from "../../../hooks/passenger/rideV2/useActiveRideV2";
// import CancelRideSheet from "../../../components/passenger/ride/CancelRideSheet";

// export default function DriverEnRoute() {
//   const navigate = useNavigate();
//   const {
//   backendRide,
//   busy,
//   cancelOpen,
//   openCancel,
//   closeCancel,
//   confirmCancel,
// } = useActiveRideV2();

//   const {
//     booking,
//     updateBooking,
//   } = useRideV2();

//   return (
//     <>
//     <RideLayout
//       mapHeight={380}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/driver-assigned`}
//       footer={
//         <>
//           <RideButton
//             disabled={!booking.driver}
//             variant="outline"
//             onClick={() => {
//               updateBooking({
//                 status: "arrived",
//               });

//               navigate(
//                 `${RIDE_V2_BASE}/driver-arrived`,
//                 { replace: true },
//               );
//             }}
//           >
//             Simulate Driver Arrival
//           </RideButton>

//           <RideButton
//   variant="danger"
//   disabled={busy}
//   onClick={openCancel}
// >
//   {busy
//     ? "Cancelling..."
//     : "Cancel Ride"}
// </RideButton>
//         </>
//       }
//     >
//       <SectionHeading
//         title="Driver On the Way"
//         description="Your driver is heading to your pickup location."
//       />

//       {booking.driver && (
//         <DriverDetailsCard
//           driver={booking.driver}
//           tier={booking.tier?.name}
//         />
//       )}

//       <div className="mt-4">
//         <InfoBanner>
//           Please be ready at your selected
//           pickup location.
//         </InfoBanner>
//       </div>
//     </RideLayout>
    
//      <CancelRideSheet
//       open={cancelOpen}
//       onClose={closeCancel}
//       onConfirm={confirmCancel}
//     />
//       </>
//   );
// }