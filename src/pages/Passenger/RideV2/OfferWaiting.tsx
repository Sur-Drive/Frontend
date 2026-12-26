import {
  Clock3,
  LoaderCircle,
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

export default function OfferWaiting() {
  const navigate = useNavigate();

  const { booking } = useRideV2();

  const {
    rideId,
    backendRide,
    busy,
    error,
    connected,
    cancelOpen,
    openCancel,
    closeCancel,
    confirmCancel,
    refresh,
  } = useActiveRideV2();

  const offerPrice =
    backendRide?.riderOfferPrice ??
    booking.offerPrice;

  const systemPrice =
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
          rideId ? (
            <RideButton
              variant="danger"
              disabled={busy}
              onClick={openCancel}
            >
              {busy
                ? "Cancelling..."
                : "Cancel Request"}
            </RideButton>
          ) : (
            <RideButton
              onClick={() =>
                navigate(
                  "/passenger/home",
                )
              }
            >
              Return Home
            </RideButton>
          )
        }
      >
        <WaitingState
          icon={<Clock3 size={30} />}
          title={
            rideId
              ? "Waiting for the driver"
              : "No active offer"
          }
          description={
            rideId
              ? "Your offer has been submitted. A matching driver can accept or send one final counter-offer."
              : "Request a ride to submit an offer."
          }
        >
          {rideId && (
            <>
              <div className="flex items-center justify-center gap-2 mb-4 text-[#6E43A3]">
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />

                <span className="text-sm font-semibold">
                  Awaiting response...
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[#F0E9FA]">
                <div className="w-full h-full rounded-full bg-[#6E43A3] animate-pulse" />
              </div>

              <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
                <PriceRow
                  label="Your offer"
                  value={formatMoney(
                    offerPrice,
                  )}
                  highlighted
                />

                <PriceRow
                  label="System price"
                  value={formatMoney(
                    systemPrice,
                  )}
                />
              </div>

              <p className="mt-4 text-center text-xs text-[#817993]">
                {connected
                  ? "Connected to live ride updates"
                  : "Checking for driver responses"}
              </p>
            </>
          )}

          {error && (
            <div className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50">
              {error}

              <button
                type="button"
                onClick={() => void refresh()}
                className="block mt-2 font-semibold"
              >
                Refresh status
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
//   Clock3,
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

// export default function OfferWaiting() {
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

//   useEffect(() => {
//     if (seconds !== 0) return;

//     updateBooking({
//       status: "searching",
//       agreedPrice: booking.systemPrice,
//     });

//     navigate(
//       `${RIDE_V2_BASE}/next-driver`,
//       { replace: true },
//     );
//   }, [
//     seconds,
//     booking.systemPrice,
//     navigate,
//     updateBooking,
//   ]);

//   const simulateCounter = () => {
//     const counter = Math.max(
//       booking.offerPrice,
//       Math.round(
//         (
//           booking.offerPrice +
//           booking.systemPrice
//         ) / 200,
//       ) * 100,
//     );

//     updateBooking({
//       counterPrice: counter,
//       status: "counter-offer",
//     });

//     navigate(
//       `${RIDE_V2_BASE}/counter-offer`,
//     );
//   };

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
//         icon={<Clock3 size={30} />}
//         title="Waiting for the driver"
//         description="Your offer went to the nearest matching driver. They have 45 seconds to accept or send one final counter-offer."
//       >
//         <p className="mb-4 text-center text-lg font-bold text-[#6E43A3]">
//           00:{String(seconds).padStart(2, "0")}
//         </p>

//         <div className="h-1.5 overflow-hidden rounded-full bg-[#F0E9FA]">
//           <div
//             style={{
//               width: `${(seconds / 45) * 100}%`,
//             }}
//             className="h-full rounded-full bg-[#6E43A3] transition-all"
//           />
//         </div>

//         <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
//           <PriceRow
//             label="Your offer"
//             value={formatMoney(
//               booking.offerPrice,
//             )}
//             highlighted
//           />

//           <PriceRow
//             label="System price"
//             value={formatMoney(
//               booking.systemPrice,
//             )}
//           />
//         </div>

//         {/* FRONTEND PREVIEW ONLY */}

//         <div className="p-3 mt-4 border border-dashed rounded-xl">
//           <p className="mb-3 text-xs text-gray-500">
//             Preview driver responses
//           </p>

//           <div className="space-y-2">
//             <RideButton
//               variant="outline"
//               onClick={() => {
//                 assignPreviewDriver(
//                   booking.offerPrice,
//                 );

//                 navigate(
//                   `${RIDE_V2_BASE}/driver-assigned`,
//                   { replace: true },
//                 );
//               }}
//             >
//               Simulate Acceptance
//             </RideButton>

//             <RideButton
//               variant="outline"
//               onClick={simulateCounter}
//             >
//               Simulate Counter-offer
//             </RideButton>

//             <RideButton
//               variant="outline"
//               onClick={() => {
//                 updateBooking({
//                   status: "searching",
//                   agreedPrice:
//                     booking.systemPrice,
//                 });

//                 navigate(
//                   `${RIDE_V2_BASE}/next-driver`,
//                   { replace: true },
//                 );
//               }}
//             >
//               Simulate Decline
//             </RideButton>
//           </div>
//         </div>
//       </WaitingState>
//     </RideLayout>
//   );
// }