import {
  LoaderCircle,
} from "lucide-react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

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

import CancelRideSheet from "../../../components/passenger/ride/CancelRideSheet";

export default function DriverArrived() {
  const navigate = useNavigate();

  const { booking } = useRideV2();

  const {
    rideId,
    backendRide,
    busy,
    error,
    cancelOpen,
    openCancel,
    closeCancel,
    confirmCancel,
  } = useActiveRideV2();

  const {
    driver,
    loading,
  } = useRideV2Driver(
    rideId,
    backendRide,
  );

  const hasArrived =
    backendRide?.status ===
    "driver_arrived";

  if (!rideId) {
    return (
      <Navigate
        to="/passenger/home"
        replace
      />
    );
  }

  return (
    <>
      <RideLayout
        mapHeight={350}
        editableRoute={false}
        disableBack
        backTo={`${RIDE_V2_BASE}/driver-en-route`}
        footer={
          <>
            <RideButton
              disabled={
                busy ||
                !driver ||
                !hasArrived
              }
              onClick={() =>
                navigate(
                  `${RIDE_V2_BASE}/verify`,
                )
              }
            >
              Verify Your Ride
            </RideButton>

            <RideButton
              variant="danger"
              disabled={busy}
              onClick={openCancel}
            >
              {busy
                ? "Cancelling..."
                : "Cancel Ride"}
            </RideButton>
          </>
        }
      >
        <SectionHeading
          title="Driver Arrived"
          description="Your driver is waiting at your pickup location."
        />

        {driver ? (
          <DriverDetailsCard
            driver={driver}
            tier={booking.tier?.name}
          />
        ) : (
          <div className="flex items-center justify-center gap-2 p-5 bg-white shadow-sm rounded-2xl">
            {loading && (
              <LoaderCircle
                size={18}
                className="animate-spin text-[#6E43A3]"
              />
            )}

            <p className="text-sm text-[#817993]">
              {loading
                ? "Loading driver details..."
                : "Driver details unavailable."}
            </p>
          </div>
        )}

        <div className="mt-5">
          <InfoBanner>
            Verify that the driver and vehicle
            match the details shown before
            entering the vehicle.
          </InfoBanner>
        </div>

        {error && (
          <div className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50">
            {error}
          </div>
        )}
      </RideLayout>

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

// export default function DriverArrived() {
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
//       mapHeight={350}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/driver-en-route`}
//       footer={
//         <>
//           <RideButton
//             disabled={!booking.driver}
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/verify`,
//               )
//             }
//           >
//             Verify Your Ride
//           </RideButton>

//          <RideButton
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
//         title="Driver Arrived"
//         description="Your driver is waiting at your pickup location."
//       />

//       {booking.driver && (
//         <DriverDetailsCard
//           driver={booking.driver}
//           tier={booking.tier?.name}
//         />
//       )}

//       <div className="mt-5">
//         <InfoBanner>
//           Verify that the driver and vehicle
//           match the details shown before
//           entering the vehicle.
//         </InfoBanner>
//       </div>
//     </RideLayout>

//      <CancelRideSheet
//       open={cancelOpen}
//       onClose={closeCancel}
//       onConfirm={confirmCancel}
//     />
//     </>
//   );
// }