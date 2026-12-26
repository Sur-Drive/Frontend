import {
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import {
  useState,
} from "react";

import {
  Navigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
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

import ShareRideSheet from "../../../components/passenger/ride/ShareRideSheet";

export default function DriverAssigned() {
  const { booking } = useRideV2();

  const {
    rideId,
    backendRide,
    loading,
    busy,
    error,
    refresh,
    cancelOpen,
    openCancel,
    closeCancel,
    confirmCancel,
  } = useActiveRideV2();

  const {
    driver,
    loading: driverLoading,
    error: driverError,
  } = useRideV2Driver(
    rideId,
    backendRide,
  );

  const [shareOpen, setShareOpen] =
    useState(false);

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
        mapHeight={400}
        showRouteCard={false}
        editableRoute={false}
        disableBack
        backTo={`${RIDE_V2_BASE}/driver-assigned`}
        footer={
          <RideButton
            variant="danger"
            disabled={busy}
            onClick={openCancel}
          >
            {busy
              ? "Cancelling..."
              : "Cancel Ride"}
          </RideButton>
        }
      >
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-[20px] font-bold">
            Driver Assigned
          </h1>

          <span className="rounded-md bg-[#F0E9FA] px-2.5 py-1.5 text-xs font-medium text-[#6E43A3]">
            Driver matched
          </span>
        </div>

        {driver ? (
          <DriverDetailsCard
            driver={driver}
            tier={booking.tier?.name}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-6 bg-white shadow-sm rounded-2xl">
            {(loading || driverLoading) && (
              <LoaderCircle
                size={24}
                className="animate-spin text-[#6E43A3]"
              />
            )}

            <p className="text-sm text-[#817993]">
              {loading || driverLoading
                ? "Loading driver details..."
                : "Driver details are currently unavailable."}
            </p>

            {!loading && !driverLoading && (
              <button
                type="button"
                onClick={() => void refresh()}
                className="text-xs font-semibold text-[#6E43A3]"
              >
                Refresh details
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={!backendRide?.driverId}
          onClick={() => setShareOpen(true)}
          className="flex items-center justify-between w-full p-4 mt-4 text-sm font-medium bg-white shadow-sm rounded-xl disabled:opacity-50"
        >
          Share Trip Live Status

          <ChevronRight
            size={17}
            className="text-[#817993]"
          />
        </button>

        {(error || driverError) && (
          <div className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50">
            {error ||
              "Unable to load driver details."}
          </div>
        )}
      </RideLayout>

      <CancelRideSheet
        open={cancelOpen}
        onClose={closeCancel}
        onConfirm={confirmCancel}
      />

      <ShareRideSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        rideId={rideId}
      />
    </>
  );
}

// import {
//   ChevronRight,
// } from "lucide-react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import {
//   toast,
// } from "sonner";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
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

// export default function DriverAssigned() {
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

//   if (!booking.driver) {
//     return (
//       <RideLayout
//         footer={
//           <RideButton
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/confirm`,
//               )
//             }
//           >
//             Return to Booking
//           </RideButton>
//         }
//       >
//         No driver has been assigned.
//       </RideLayout>
//     );
//   }

//   return (
//     <>
//     <RideLayout
//       mapHeight={400}
//       showRouteCard={false}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/driver-assigned`}
//       footer={
//         <>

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
//       <div className="flex items-center justify-between mb-5">
//         <h1 className="text-[20px] font-bold">
//           Driver Assigned
//         </h1>

//         <span className="rounded-md bg-[#F0E9FA] px-2.5 py-1.5 text-xs font-medium text-[#6E43A3]">
//           5 min away
//         </span>
//       </div>

//       <DriverDetailsCard
//         driver={booking.driver}
//         tier={booking.tier?.name}
//       />

//       <button
//         type="button"
//         onClick={() =>
//           toast.info(
//             "Live trip sharing requires an active backend ride.",
//           )
//         }
//         className="flex items-center justify-between w-full p-4 mt-4 text-sm font-medium bg-white shadow-sm rounded-xl"
//       >
//         Share Trip Live Status

//         <ChevronRight
//           size={17}
//           className="text-[#817993]"
//         />
//       </button>
//     </RideLayout>

//      <CancelRideSheet
//       open={cancelOpen}
//       onClose={closeCancel}
//       onConfirm={confirmCancel}
//     />
//     </>
//   );
// }