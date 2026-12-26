import {
  CarFront,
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

export default function NextDriver() {
  const navigate = useNavigate();

  const { booking } = useRideV2();

  const {
    rideId,
    backendRide,
    busy,
    error,
    makeNewOffer,
    cancelOpen,
    openCancel,
    closeCancel,
    confirmCancel,
  } = useActiveRideV2();

  const systemPrice =
    backendRide?.systemPrice ??
    booking.systemPrice;

  const currentOffer =
    backendRide?.riderOfferPrice ??
    systemPrice;

  const offerSystemPrice = async () => {
    const response =
      await makeNewOffer(systemPrice);

    if (
      response?.status === "searching" ||
      response?.status === "requested"
    ) {
      navigate(
        `${RIDE_V2_BASE}/offer-waiting`,
        { replace: true },
      );
    }
  };

  return (
    <>
      <RideLayout
        mapHeight={365}
        editableRoute={false}
        disableBack
        backTo={`${RIDE_V2_BASE}/offer-waiting`}
        footer={
          <>
            <RideButton
              disabled={busy || !rideId}
              onClick={() =>
                navigate(
                  `${RIDE_V2_BASE}/offer-waiting`,
                  { replace: true },
                )
              }
            >
              Continue with My Offer
            </RideButton>

            <RideButton
              variant="outline"
              disabled={
                busy ||
                !rideId ||
                systemPrice <= 0 ||
                currentOffer === systemPrice
              }
              onClick={offerSystemPrice}
            >
              Offer System Price
            </RideButton>

            <RideButton
              variant="outline"
              disabled={busy || !rideId}
              onClick={() =>
                navigate(
                  `${RIDE_V2_BASE}/make-offer`,
                )
              }
            >
              Make Another Offer
            </RideButton>

            <RideButton
              variant="danger"
              disabled={busy || !rideId}
              onClick={openCancel}
            >
              Cancel Request
            </RideButton>
          </>
        }
      >
        <WaitingState
          icon={<CarFront size={30} />}
          title="Finding the next driver"
          description="The previous offer was not agreed. Matching continues with your current offer."
        >
          <div className="p-3 bg-white shadow-sm rounded-xl">
            <PriceRow
              label="Your current offer"
              value={formatMoney(
                currentOffer,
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

          {error && (
            <div className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50">
              {error}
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

// export default function NextDriver() {
//   const navigate = useNavigate();

//   const {
//     booking,
//     updateBooking,
//   } = useRideV2();

//   return (
//     <RideLayout
//       mapHeight={365}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/confirm`}
//       footer={
//         <>
//           <RideButton
//             variant="outline"
//             onClick={() =>
//               navigate(
//                 `${RIDE_V2_BASE}/make-offer`,
//               )
//             }
//           >
//             Make Another Offer
//           </RideButton>

//           <RideButton
//             variant="danger"
//             onClick={() => {
//               updateBooking({
//                 status: "cancelled",
//               });

//               navigate(
//                 `${RIDE_V2_BASE}/confirm`,
//               );
//             }}
//           >
//             Cancel Request
//           </RideButton>
//         </>
//       }
//     >
//       <WaitingState
//         icon={<CarFront size={30} />}
//         title="Finding the next driver"
//         description="The offer was not agreed. Your request is going to the next driver at the system price."
//       >
//         <div className="p-3 bg-white shadow-sm rounded-xl">
//           <PriceRow
//             label="Your offer (not agreed)"
//             value={formatMoney(
//               booking.offerPrice,
//             )}
//           />

//           <PriceRow
//             label="Now requesting at"
//             value={formatMoney(
//               booking.systemPrice,
//             )}
//             highlighted
//           />
//         </div>

//         <RideButton
//           className="mt-4"
//           variant="outline"
//           onClick={() =>
//             navigate(
//               `${RIDE_V2_BASE}/searching`,
//               { replace: true },
//             )
//           }
//         >
//           Preview Next Driver Search
//         </RideButton>
//       </WaitingState>
//     </RideLayout>
//   );
// }