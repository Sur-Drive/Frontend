import {
  ChevronRight,
  UserRound,
  LoaderCircle,
} from "lucide-react";

import {
  useEffect,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
  InfoBanner,
  DriverAvatar,
} from "./components/RideUI";

import {
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

import {
  useActiveRideV2,
  hasActiveCounter,
} from "../../../hooks/passenger/rideV2/useActiveRideV2";

import {
  useRideCountdown,
} from "../../../hooks/passenger/rideV2/useRideCountdown";

export default function DriverCounterOffer() {
  const navigate = useNavigate();

  const { booking } = useRideV2();

  const {
    backendRide,
    busy,
    error,
    acceptCounter,
    rejectCounter,
    refresh,
  } = useActiveRideV2();

  const counterPrice =
    backendRide?.driverCounterPrice ?? 0;

  const offerPrice =
    backendRide?.riderOfferPrice ??
    booking.offerPrice;

  const seconds = useRideCountdown(
    backendRide?.counterExpiresAt,
  );

  const counterActive =
    hasActiveCounter(backendRide);

  useEffect(() => {
    if (seconds === 0) {
      void refresh();
    }
  }, [seconds, refresh]);

  const handleAccept = async () => {
    if (!counterActive || busy) return;

    await acceptCounter();

    // Navigation follows the confirmed
    // backend status.
  };

  const handleDecline = async () => {
    if (!counterActive || busy) return;

    const response = await rejectCounter();

    if (!response) return;

    if (
      response.status === "searching" ||
      response.status === "requested"
    ) {
      navigate(
        `${RIDE_V2_BASE}/next-driver`,
        { replace: true },
      );
    }
  };

  return (
    <RideLayout
      mapHeight={350}
      editableRoute={false}
      disableBack
      backTo={`${RIDE_V2_BASE}/offer-waiting`}
      footer={
        <>
          <RideButton
            disabled={
              busy || !counterActive
            }
            onClick={handleAccept}
          >
            {busy ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              `Accept ${formatMoney(
                counterPrice,
              )}`
            )}
          </RideButton>

          <RideButton
            variant="outline"
            disabled={
              busy || !counterActive
            }
            onClick={handleDecline}
          >
            Decline
          </RideButton>
        </>
      }
    >
      <SectionHeading
        title="Driver Counter-offer"
        description="This is the driver's one and final counter"
      />

      <div className="p-4 bg-white shadow-sm rounded-2xl">
        <div className="flex items-center gap-3">
          {booking.driver ? (
            <DriverAvatar
              src={booking.driver.avatar}
            />
          ) : (
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#F0E9FA] text-[#6E43A3]">
              <UserRound size={23} />
            </div>
          )}

          <div className="flex-1">
            <p className="text-sm font-semibold">
              {booking.driver?.name ||
                "Matching driver"}
            </p>

            <p className="mt-1 text-xs text-[#817993]">
              {booking.category.toUpperCase()} ·
              Grade {booking.tier?.grade}
            </p>
          </div>

          {seconds !== null && (
            <span className="rounded bg-[#FFF8E8] px-2 py-1 text-xs text-[#C7A047]">
              {seconds}s
            </span>
          )}
        </div>

        <div className="my-4 border-t border-[#EFEDF1]" />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-[#817993]">
              Your offer
            </p>

            <p className="mt-1 text-xl font-bold">
              {formatMoney(offerPrice)}
            </p>
          </div>

          <ChevronRight
            size={20}
            className="text-[#B9B3C1]"
          />

          <div className="text-right">
            <p className="text-xs text-[#817993]">
              Driver counter
            </p>

            <p className="mt-1 text-xl font-bold text-[#6E43A3]">
              {formatMoney(counterPrice)}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50">
          {error}
        </div>
      )}

      <div className="mt-5">
        <InfoBanner variant="warning">
          If you decline, matching resumes
          with your original offer. You can
          also submit another offer.
        </InfoBanner>
      </div>
    </RideLayout>
  );
}

// import {
//   ChevronRight,
//   Star,
// } from "lucide-react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
//   SectionHeading,
//   InfoBanner,
//   DriverAvatar,
// } from "./components/RideUI";

// import {
//   PREVIEW_DRIVER,
//   formatMoney,
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// export default function DriverCounterOffer() {
//   const navigate = useNavigate();

//   const {
//     booking,
//     updateBooking,
//     assignPreviewDriver,
//   } = useRideV2();

//   return (
//     <RideLayout
//       mapHeight={350}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/confirm`}
//       footer={
//         <>
//           <RideButton
//             disabled={
//               booking.counterPrice <= 0
//             }
//             onClick={() => {
//               assignPreviewDriver(
//                 booking.counterPrice,
//               );

//               navigate(
//                 `${RIDE_V2_BASE}/driver-assigned`,
//                 { replace: true },
//               );
//             }}
//           >
//             Accept{" "}
//             {formatMoney(
//               booking.counterPrice,
//             )}
//           </RideButton>

//           <RideButton
//             variant="outline"
//             onClick={() => {
//               updateBooking({
//                 agreedPrice:
//                   booking.systemPrice,
//                 status: "searching",
//               });

//               navigate(
//                 `${RIDE_V2_BASE}/next-driver`,
//                 { replace: true },
//               );
//             }}
//           >
//             Decline
//           </RideButton>
//         </>
//       }
//     >
//       <SectionHeading
//         title="Driver Counter-offer"
//         description="This is the driver's one and final counter"
//       />

//       <div className="p-4 bg-white shadow-sm rounded-2xl">
//         <div className="flex items-center gap-3">
//           <DriverAvatar
//             src={PREVIEW_DRIVER.avatar}
//           />

//           <div className="flex-1">
//             <p className="text-sm font-semibold">
//               {PREVIEW_DRIVER.name}
//             </p>

//             <p className="mt-1 text-xs text-[#817993]">
//               {booking.category.toUpperCase()} ·
//               Grade {booking.tier?.grade}
//             </p>
//           </div>

//           <span className="flex items-center gap-1 rounded bg-[#FFF8E8] px-2 py-1 text-xs text-[#C7A047]">
//             <Star size={12} fill="currentColor" />
//             4.9
//           </span>
//         </div>

//         <div className="my-4 border-t border-[#EFEDF1]" />

//         <div className="flex items-center justify-between">
//           <div>
//             <p className="text-xs text-[#817993]">
//               Your offer
//             </p>

//             <p className="mt-1 text-xl font-bold">
//               {formatMoney(
//                 booking.offerPrice,
//               )}
//             </p>
//           </div>

//           <ChevronRight
//             size={20}
//             className="text-[#B9B3C1]"
//           />

//           <div className="text-right">
//             <p className="text-xs text-[#817993]">
//               Driver counter
//             </p>

//             <p className="mt-1 text-xl font-bold text-[#6E43A3]">
//               {formatMoney(
//                 booking.counterPrice,
//               )}
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="mt-5">
//         <InfoBanner variant="warning">
//           If you decline, the request moves
//           to the next driver at the system
//           price of{" "}
//           {formatMoney(
//             booking.systemPrice,
//           )}
//           . You can offer again.
//         </InfoBanner>
//       </div>
//     </RideLayout>
//   );
// }