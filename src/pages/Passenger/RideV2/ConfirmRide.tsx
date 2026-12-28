import {
  CreditCard,
  Wallet,
  LoaderCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
  VehicleSample,
  InfoBanner,
} from "./components/RideUI";

import {
  CATEGORIES,
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import { useRideV2 } from "./RideV2Context";

import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  useRideBooking,
} from "../../../hooks/passenger/rideV2/useRideBooking";

import {
  getStoredActiveRideId,
} from "../../../utils/passengerActiveRide";

import { getEstimateKey } from "./rideV2.utils";

export default function ConfirmRide() {
  const navigate = useNavigate();

  const { ride } = usePassengerRide();
  const { booking } = useRideV2();

  const {
    bookRide,
    submitting,
    error,
  } = useRideBooking();

  const category = CATEGORIES.find(
    (item) => item.id === booking.category,
  );

  const kind = booking.vehicleKind;

  const activeRideId =
    booking.rideId ??
    ride.rideId ??
    getStoredActiveRideId();

  const hasActiveRide = Boolean(activeRideId);

  const estimateValid = Boolean(
    booking.tier?.estimateKey &&
    booking.tier.estimateKey ===
      getEstimateKey(ride, booking),
  );

  const canRequest = Boolean(
    booking.tier &&
    kind &&
    Number.isFinite(booking.systemPrice) &&
    booking.systemPrice > 0 &&
    estimateValid &&
    !hasActiveRide &&
    !submitting,
  );

  const locked = submitting || hasActiveRide;

  const handleRequestRide = async () => {
    if (!canRequest) return;

    const response = await bookRide({
      pricingMode: "system",
    });

    if (!response) return;

    navigate(`${RIDE_V2_BASE}/searching`, {
      replace: true,
    });
  };

  return (
    <RideLayout
      mapHeight={350}
      editableRoute={!locked}
      disableBack={locked}
      backTo={`${RIDE_V2_BASE}/service-tier`}
      footer={
        <>
          <RideButton
            disabled={!canRequest}
            onClick={handleRequestRide}
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

                Requesting ride...
              </span>
            ) : (
              "Request Ride"
            )}
          </RideButton>

          <RideButton
            disabled={!canRequest}
            variant="outline"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/make-offer`,
              )
            }
          >
            Make an Offer
          </RideButton>
        </>
      }
    >
      <SectionHeading
        title="Confirm Ride"
        description="Review your ride before requesting"
      />

      <div className="p-3 bg-white shadow-sm rounded-2xl">
        <div className="flex items-center gap-3">
          <VehicleSample
            category={booking.category}
          />

          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold">
              {category?.name} · {kind?.name}
            </h3>

            <div className="mt-2 flex items-center gap-2 text-[11px]">
              <span className="rounded bg-[#F0E9FA] px-2 py-1 text-[#6E43A3]">
                Grade {booking.tier?.grade}
              </span>

              <span className="text-[#817993]">
                {booking.tier?.name}
              </span>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[11px] text-[#817993]">
              System price
            </p>

            <p className="mt-1 text-[17px] font-bold">
              {formatMoney(booking.systemPrice)}
            </p>
          </div>
        </div>

        <div className="my-4 border-t border-[#EFEDF1]" />

        <div className="flex items-center gap-3">
          <span className="text-[#6E43A3]">
            {booking.paymentMethod === "wallet" ? (
              <Wallet size={19} />
            ) : (
              <CreditCard size={19} />
            )}
          </span>

          <span className="flex-1 text-sm font-medium">
            {booking.paymentMethod === "wallet"
              ? "SurDrive Wallet"
              : "Card payment"}
          </span>

          <button
            type="button"
            disabled={locked}
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/payment-method`,
              )
            }
            className="text-xs font-semibold text-[#6E43A3] disabled:opacity-50"
          >
            Change
          </button>
        </div>
      </div>

      {hasActiveRide && (
        <div className="p-4 mt-4 rounded-xl bg-[#F0E9FA]">
          <p className="text-sm font-semibold text-[#6E43A3]">
            You already have a ride request.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/searching`,
                { replace: true },
              )
            }
            className="mt-2 text-sm font-semibold text-[#6E43A3]"
          >
            View active ride
          </button>
        </div>
      )}

      {!estimateValid && !hasActiveRide && (
        <div className="p-4 mt-4 rounded-xl bg-amber-50">
          <p className="text-sm font-semibold text-amber-900">
            Your trip details have changed.
          </p>

          <button
            type="button"
            disabled={locked}
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/service-tier`,
              )
            }
            className="mt-2 text-sm font-semibold text-[#6E43A3]"
          >
            Recalculate fare
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50"
        >
          {error}
        </div>
      )}

      <div className="mt-4">
        <InfoBanner>
          Requesting this ride accepts the
          system price. Want a different
          amount? Make an offer.
        </InfoBanner>
      </div>
    </RideLayout>
  );
}

// import {
//   CreditCard,
//   Wallet,
//   LoaderCircle,
// } from "lucide-react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
//   SectionHeading,
//   VehicleSample,
//   InfoBanner,
// } from "./components/RideUI";

// import {
//   CATEGORIES,
//   formatMoney,
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// import {
//   usePassengerRide,
// } from "../../../context/PassengerRideContext";

// import {
//   useRideBooking,
// } from "../../../hooks/passenger/rideV2/useRideBooking";

// import {
//   getEstimateKey,
// } from "./rideV2.utils";

// export default function ConfirmRide() {
//   const navigate = useNavigate();

//   const { ride } = usePassengerRide();

//   const { booking } = useRideV2();

//   const {
//     bookRide,
//     submitting,
//     error,
//   } = useRideBooking();

//   const category = CATEGORIES.find(
//     (item) =>
//       item.id === booking.category,
//   );

//   const kind = booking.vehicleKind;

//   const estimateValid =
//     booking.tier?.estimateKey ===
//     getEstimateKey(ride, booking);

//   const canRequest = Boolean(
//     booking.tier &&
//     kind &&
//     booking.systemPrice > 0 &&
//     estimateValid &&
//     !booking.rideId &&
//     !ride.rideId &&
//     !submitting,
//   );

//   const handleRequestRide = async () => {
//       if (!canRequest) return;
      
//   const response = await bookRide({
//     pricingMode: "system",
//   });

//   if (!response) {
//     return;
//   }

//   navigate(
//     `${RIDE_V2_BASE}/searching`,
//     {
//       replace: true,
//     },
//   );
// };


//   return (
//   <RideLayout
//   mapHeight={350}
//   editableRoute={!submitting}
//   disableBack={submitting}
//   backTo={`${RIDE_V2_BASE}/service-tier`}
//       footer={
//         <>
//           <RideButton
//             // disabled={!canRequest}
//             disabled={
//     submitting ||
//     Boolean(booking.rideId)
//   }
//             onClick={handleRequestRide}
//           >
//             {submitting ? (
//               <span className="flex items-center justify-center gap-2">
//                 <LoaderCircle
//                   size={18}
//                   className="animate-spin"
//                 />

//                 Requesting ride...
//               </span>
//             ) : (
//               "Request Ride"
//             )}
//           </RideButton>

//           <RideButton
//             // disabled={!canRequest}
//              disabled={
//     submitting ||
//     Boolean(booking.rideId)
//   }
//             variant="outline"
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/make-offer`,
//               )
//             }
//           >
//             Make an Offer
//           </RideButton>
//         </>
//       }
//     >
//       <SectionHeading
//         title="Confirm Ride"
//         description="Review your ride before requesting"
//       />

//       <div className="p-3 bg-white shadow-sm rounded-2xl">
//         <div className="flex items-center gap-3">
//           <VehicleSample
//             category={booking.category}
//           />

//           <div className="flex-1 min-w-0">
//             <h3 className="text-sm font-semibold">
//               {category?.name} · {kind?.name}
//             </h3>

//             <div className="mt-2 flex items-center gap-2 text-[11px]">
//               <span className="rounded bg-[#F0E9FA] px-2 py-1 text-[#6E43A3]">
//                 Grade {booking.tier?.grade}
//               </span>

//               <span className="text-[#817993]">
//                 {booking.tier?.name}
//               </span>
//             </div>
//           </div>

//           <div className="text-right">
//             <p className="text-[11px] text-[#817993]">
//               System price
//             </p>

//             <p className="mt-1 text-[17px] font-bold">
//               {formatMoney(
//                 booking.systemPrice,
//               )}
//             </p>
//           </div>
//         </div>

//         <div className="my-4 border-t border-[#EFEDF1]" />

//         <div className="flex items-center gap-3">
//           <span className="text-[#6E43A3]">
//             {booking.paymentMethod === "wallet"
//               ? <Wallet size={19} />
//               : <CreditCard size={19} />}
//           </span>

//           <span className="flex-1 text-sm font-medium">
//             {booking.paymentMethod === "wallet"
//               ? "SurDrive Wallet"
//               : "Card payment"}
//           </span>

//           <button
//             type="button"
//             disabled={submitting}
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/payment-method`,
//               )
//             }
//             className="text-xs font-semibold text-[#6E43A3] disabled:opacity-50"
//           >
//             Change
//           </button>
//         </div>
//       </div>

//       {!estimateValid && (
//         <div className="p-4 mt-4 rounded-xl bg-amber-50">
//           <p className="text-sm font-semibold text-amber-900">
//             Your trip details have changed.
//           </p>

//           <button
//             type="button"
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/service-tier`,
//               )
//             }
//             className="mt-2 text-sm font-semibold text-[#6E43A3]"
//           >
//             Recalculate fare
//           </button>
//         </div>
//       )}

//       {error && (
//         <div
//           role="alert"
//           className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50"
//         >
//           {error}
//         </div>
//       )}

//       <div className="mt-4">
//         <InfoBanner>
//           Requesting this ride accepts the
//           system price. Want a different
//           amount? Make an offer.
//         </InfoBanner>
//       </div>
//     </RideLayout>
//   );
// }

