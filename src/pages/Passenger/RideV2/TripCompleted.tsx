import {
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  RideButton,
  InfoBanner,
} from "./components/RideUI";

import {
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
  useActiveRideV2,
} from "../../../hooks/passenger/rideV2/useActiveRideV2";

export default function TripCompleted() {
  const navigate = useNavigate();

  const { booking } = useRideV2();

  const {
    backendRide,
    loading,
    error,
    refresh,
  } = useActiveRideV2();

  const paymentConfirmed =
    backendRide?.status === "paid" ||
    backendRide?.status === "closed";

  const finalFare =
    backendRide?.finalFare;

  const fareAvailable =
    typeof finalFare === "number" &&
    Number.isFinite(finalFare);

  return (
    <div className="font-outfit min-h-[100dvh] bg-white">
      <main className="mx-auto flex min-h-[100dvh] max-w-[540px] flex-col px-5 pb-8 pt-16">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#E9F8EE] text-[#2EAF66]">
          <CheckCircle2 size={48} />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-center">
          Trip Completed
        </h1>

        <p className="mt-3 text-center text-sm text-[#99959D]">
          Thank you for riding with SurDrive.
        </p>

        <div className="p-4 mt-8 bg-white shadow-sm rounded-2xl">
          <PriceRow
            label="Trip fare"
            value={
              fareAvailable
                ? formatMoney(finalFare)
                : "Calculating..."
            }
          />

          <PriceRow
            label="Payment method"
            value={
              (
                backendRide?.paymentMethod ??
                booking.paymentMethod
              ) === "wallet"
                ? "Wallet"
                : "Card"
            }
          />

          <PriceRow
            label="Payment status"
            value={
              paymentConfirmed
                ? "Paid"
                : "Pending"
            }
          />

          <div className="my-3 border-t" />

          <PriceRow
            label="Total"
            value={
              fareAvailable
                ? formatMoney(finalFare)
                : "Pending"
            }
            highlighted
          />
        </div>

        <div className="mt-5">
          <InfoBanner>
            {paymentConfirmed
              ? "Your trip payment has been confirmed."
              : "Your trip payment is being processed. We will update your payment status once it is confirmed."}
          </InfoBanner>
        </div>

        {error && (
          <div className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50">
            {error}

            <button
              type="button"
              onClick={() => void refresh()}
              className="block mt-2 font-semibold"
            >
              Refresh payment status
            </button>
          </div>
        )}

        <div className="pt-8 mt-auto">
          <RideButton
            disabled={
              loading ||
              !paymentConfirmed
            }
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/rate-driver`,
              )
            }
          >
            {paymentConfirmed ? (
              "Rate Driver"
            ) : (
              <span className="flex items-center justify-center gap-2">
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

                Awaiting Payment
              </span>
            )}
          </RideButton>
        </div>
      </main>
    </div>
  );
}

// import {
//   CheckCircle2,
// } from "lucide-react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import {
//   RideButton,
//   InfoBanner,
// } from "./components/RideUI";

// import {
//   PriceRow,
// } from "./components/RideScreens";

// import {
//   RIDE_V2_BASE,
//   formatMoney,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// export default function TripCompleted() {
//   const navigate = useNavigate();

//   const {
//     booking,
//   } = useRideV2();

//   return (
//     <div className="font-outfit min-h-[100dvh] bg-white">
//       <main className="mx-auto flex min-h-[100dvh] max-w-[540px] flex-col px-5 pb-8 pt-16">
//         <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#E9F8EE] text-[#2EAF66]">
//           <CheckCircle2 size={48} />
//         </div>

//         <h1 className="mt-6 text-2xl font-bold text-center">
//           Trip Completed
//         </h1>

//         <p className="mt-3 text-center text-sm text-[#99959D]">
//           Thank you for riding with SurDrive.
//         </p>

//         <div className="p-4 mt-8 bg-white shadow-sm rounded-2xl">
//           <PriceRow
//             label="Trip fare"
//             value={formatMoney(
//               booking.agreedPrice,
//             )}
//           />

//           <PriceRow
//             label="Payment method"
//             value={
//               booking.paymentMethod ===
//               "wallet"
//                 ? "Wallet"
//                 : "Card"
//             }
//           />

//           <div className="my-3 border-t" />

//           <PriceRow
//             label="Total"
//             value={formatMoney(
//               booking.agreedPrice,
//             )}
//             highlighted
//           />
//         </div>

//         <div className="mt-5">
//           <InfoBanner>
//             Preview trip completed. No wallet
//             debit or card payment has been
//             processed.
//           </InfoBanner>
//         </div>

//         <div className="pt-8 mt-auto">
//           <RideButton
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/rate-driver`,
//               )
//             }
//           >
//             Rate Driver
//           </RideButton>
//         </div>
//       </main>
//     </div>
//   );
// }