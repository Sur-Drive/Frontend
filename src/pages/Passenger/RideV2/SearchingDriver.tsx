import {
  CarFront,
  LoaderCircle,
  SearchX,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
} from "./components/RideUI";

import {
  WaitingState,
  PriceRow,
} from "./components/RideScreens";

import {
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

import {
  useActiveRideV2,
} from "../../../hooks/passenger/rideV2/useActiveRideV2";

import CancelRideSheet from "../../../components/passenger/ride/CancelRideSheet";

export default function SearchingDriver() {
  const navigate = useNavigate();

  const { booking } = useRideV2();

  const {
    rideId,
    backendRide,
    loading,
    busy,
    error,
    connected,
    noDriversFound,
    cancelOpen,
    openCancel,
    closeCancel,
    confirmCancel,
    refresh,
    finishRide,
  } = useActiveRideV2();

  const fare =
    backendRide?.effectivePrice ??
    backendRide?.systemPrice ??
    booking.systemPrice;

  return (
    <>
      <RideLayout
        mapHeight={365}
        editableRoute={false}
        disableBack={Boolean(rideId)}
        backTo={`${RIDE_V2_BASE}/confirm`}
        footer={
          !rideId ? (
            <RideButton
              onClick={() =>
                navigate("/passenger/home")
              }
            >
              Return Home
            </RideButton>
          ) : noDriversFound ? (
            <RideButton
              onClick={finishRide}
            >
              Return Home
            </RideButton>
          ) : (
            <RideButton
              variant="danger"
              disabled={busy}
              onClick={openCancel}
            >
              {busy
                ? "Cancelling..."
                : "Cancel Request"}
            </RideButton>
          )
        }
      >
        <WaitingState
          icon={
            noDriversFound
              ? <SearchX size={30} />
              : <CarFront size={30} />
          }
          title={
            !rideId
              ? "No active ride"
              : noDriversFound
                ? "No driver accepted yet"
                : "Searching for a driver"
          }
          description={
            !rideId
              ? "Request a ride to get started."
              : noDriversFound
                ? "No matching drivers are currently available. You can try requesting another ride."
                : "Finding the nearest available driver that matches your selected vehicle."
          }
        >
          {!noDriversFound && rideId && (
            <div className="flex items-center justify-center gap-2 text-[#6E43A3]">
              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              <span className="text-sm font-semibold">
                {loading
                  ? "Connecting..."
                  : "Searching..."}
              </span>
            </div>
          )}

          {rideId && (
            <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
              <PriceRow
                label="Your fare"
                value={formatMoney(fare)}
                highlighted
              />
            </div>
          )}

          {!noDriversFound && rideId && (
            <p className="mt-4 text-center text-xs text-[#817993]">
              {connected
                ? "Connected to live ride updates"
                : "Checking ride status automatically"}
            </p>
          )}

          {error && (
            <div className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50">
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
        </WaitingState>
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
//   CarFront,
// } from "lucide-react";

// import {
//   useEffect,
//   useState,
// } from "react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
// } from "./components/RideUI";

// import {
//   WaitingState,
//   PriceRow,
// } from "./components/RideScreens";

// import {
//   formatMoney,
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// export default function SearchingDriver() {
//   const navigate = useNavigate();

//   const {
//     booking,
//     updateBooking,
//     assignPreviewDriver,
//   } = useRideV2();

//   const [seconds, setSeconds] =
//     useState(45);

//   useEffect(() => {
//     const timer = window.setInterval(
//       () => {
//         setSeconds((previous) =>
//           Math.max(0, previous - 1),
//         );
//       },
//       1000,
//     );

//     return () =>
//       window.clearInterval(timer);
//   }, []);

//   return (
//     <RideLayout
//       mapHeight={365}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/confirm`}
//       footer={
//         <RideButton
//           variant="danger"
//           onClick={() => {
//             updateBooking({
//               status: "cancelled",
//             });

//             navigate(
//               `${RIDE_V2_BASE}/confirm`,
//               { replace: true },
//             );
//           }}
//         >
//           Cancel Request
//         </RideButton>
//       }
//     >
//       <WaitingState
//         icon={<CarFront size={30} />}
//         title={
//           seconds > 0
//             ? "Searching for a driver"
//             : "No driver accepted yet"
//         }
//         description={
//           seconds > 0
//             ? "Finding the nearest available driver that matches your selected vehicle."
//             : "Try searching again or change your ride selection."
//         }
//       >
//         <p className="text-center text-lg font-bold text-[#6E43A3]">
//           00:{String(seconds).padStart(2, "0")}
//         </p>

//         <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
//           <PriceRow
//             label="Your fare"
//             value={formatMoney(
//               booking.agreedPrice ||
//                 booking.systemPrice,
//             )}
//             highlighted
//           />
//         </div>

//         {seconds === 0 && (
//           <RideButton
//             className="mt-4"
//             variant="outline"
//             onClick={() =>
//               setSeconds(45)
//             }
//           >
//             Search Again
//           </RideButton>
//         )}

//         <RideButton
//           className="mt-4"
//           variant="outline"
//           onClick={() => {
//             assignPreviewDriver(
//               booking.agreedPrice ||
//                 booking.systemPrice,
//             );

//             navigate(
//               `${RIDE_V2_BASE}/driver-assigned`,
//               { replace: true },
//             );
//           }}
//         >
//           Simulate Driver Assignment
//         </RideButton>
//       </WaitingState>
//     </RideLayout>
//   );
// }