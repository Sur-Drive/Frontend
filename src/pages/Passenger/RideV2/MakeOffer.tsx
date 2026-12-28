import {
  Minus,
  Plus,
  LoaderCircle,
} from "lucide-react";

import {
  useRef,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
} from "./components/RideUI";

import {
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  useRideBooking,
} from "../../../hooks/passenger/rideV2/useRideBooking";

import {
  rideV2Api,
} from "../../../api/passenger/rideV2.api";

import {
  passengerRideApi,
} from "../../../api/passenger/rides";

import {
  getStoredActiveRideId,
  storeActiveRide,
} from "../../../utils/passengerActiveRide";

import {
  getEstimateKey,
} from "./rideV2.utils";

export default function MakeOffer() {
  const navigate = useNavigate();

  const { ride } = usePassengerRide();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  const {
    bookRide,
    submitting,
    error: bookingError,
  } = useRideBooking();

  const rideId =
    booking.rideId ??
    ride.rideId ??
    getStoredActiveRideId();

  const [amount, setAmount] = useState(
    booking.offerPrice ||
      booking.systemPrice,
  );

  const [updating, setUpdating] =
    useState(false);

  const [error, setError] =
    useState("");

  const actionRef = useRef(false);

  const busy = submitting || updating;

  const estimateValid = Boolean(
    booking.tier?.estimateKey &&
    booking.tier.estimateKey ===
      getEstimateKey(ride, booking),
  );

  const canSubmit = Boolean(
    !busy &&
    Number.isFinite(amount) &&
    amount > 0 &&
    (
      rideId ||
      (
        booking.tier &&
        booking.vehicleKind &&
        estimateValid
      )
    ),
  );

  const suggestions = [
    Math.max(
      100,
      Math.round(
        (booking.systemPrice - 1000) / 100,
      ) * 100,
    ),

    Math.max(
      100,
      booking.systemPrice - 500,
    ),

    booking.systemPrice,
  ].filter(
    (value, index, values) =>
      value > 0 &&
      values.indexOf(value) === index,
  );

  const sendOffer = async () => {
    if (
      !canSubmit ||
      actionRef.current
    ) {
      return;
    }

    actionRef.current = true;

    setError("");

    try {
      if (rideId) {
        setUpdating(true);

        const latest =
          await passengerRideApi.getRide(
            rideId,
          );

        if (
          latest.status !== "searching" &&
          latest.status !== "requested"
        ) {
          navigate(
            `${RIDE_V2_BASE}/searching`,
            { replace: true },
          );

          return;
        }

        await rideV2Api.makeNewOffer(
          rideId,
          amount,
        );

        try {
          const updated =
            await passengerRideApi.getRide(
              rideId,
            );

          storeActiveRide(updated);
        } catch {
          // The mutation succeeded.
          // OfferWaiting will synchronize.
        }

        updateBooking({
          offerPrice: amount,
          pricingMode: "rider_offer",
        });
      } else {
        const response = await bookRide({
          pricingMode: "rider_offer",
          riderOfferPrice: amount,
        });

        if (!response) return;
      }

      navigate(
        `${RIDE_V2_BASE}/offer-waiting`,
        { replace: true },
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to send your offer.",
      );
    } finally {
      actionRef.current = false;
      setUpdating(false);
    }
  };

  const keepSystemPrice = async () => {
    if (
      busy ||
      rideId ||
      !estimateValid ||
      actionRef.current
    ) {
      return;
    }

    actionRef.current = true;

    try {
      const response = await bookRide({
        pricingMode: "system",
      });

      if (!response) return;

      navigate(
        `${RIDE_V2_BASE}/searching`,
        { replace: true },
      );
    } finally {
      actionRef.current = false;
    }
  };

  return (
    <RideLayout
      mapHeight={350}
      editableRoute={false}
      disableBack={busy}
      backTo={
        rideId
          ? `${RIDE_V2_BASE}/next-driver`
          : `${RIDE_V2_BASE}/confirm`
      }
      footer={
        <>
          <RideButton
            disabled={!canSubmit}
            onClick={sendOffer}
          >
            {busy ? (
              <span className="flex items-center justify-center gap-2">
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

                Submitting...
              </span>
            ) : (
              "Send Offer"
            )}
          </RideButton>

          <RideButton
            variant="outline"
            disabled={
              busy ||
              (
                !rideId &&
                !estimateValid
              )
            }
            onClick={
              rideId
                ? () =>
                    navigate(
                      `${RIDE_V2_BASE}/next-driver`,
                      { replace: true },
                    )
                : keepSystemPrice
            }
          >
            {rideId
              ? "Keep Current Offer"
              : "Keep System Price"}
          </RideButton>
        </>
      }
    >
      <SectionHeading
        title="Make an Offer"
        description="Offer a different amount. The driver can accept or counter once."
      />

      <div className="px-4 py-6 bg-white shadow-sm rounded-2xl">
        <p className="text-center text-xs text-[#817993]">
          Your offer
        </p>

        <div className="flex items-center justify-center gap-5 mt-4">
          <button
            type="button"
            aria-label="Decrease offer"
            disabled={busy}
            onClick={() =>
              setAmount((previous) =>
                Math.max(
                  100,
                  previous - 100,
                ),
              )
            }
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F2F6] text-[#6E43A3] disabled:opacity-50"
          >
            <Minus size={20} />
          </button>

          <span className="text-[32px] font-bold text-[#6E43A3]">
            {formatMoney(amount)}
          </span>

          <button
            type="button"
            aria-label="Increase offer"
            disabled={busy}
            onClick={() =>
              setAmount(
                (previous) =>
                  previous + 100,
              )
            }
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F2F6] text-[#6E43A3] disabled:opacity-50"
          >
            <Plus size={20} />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mt-5">
          {suggestions.map((price) => (
            <button
              key={price}
              type="button"
              disabled={busy}
              onClick={() =>
                setAmount(price)
              }
              className={`
                rounded-full border
                px-4 py-2
                text-xs font-semibold
                ${
                  price === amount
                    ? "border-[#6E43A3] bg-[#6E43A3] text-white"
                    : "border-[#E8E4EB] bg-white"
                }
              `}
            >
              {formatMoney(price)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mt-5">
        <span className="text-xs text-[#817993]">
          System price
        </span>

        <span className="text-sm font-bold">
          {formatMoney(
            booking.systemPrice,
          )}
        </span>
      </div>

      {(error || bookingError) && (
        <div
          role="alert"
          className="p-3 mt-4 text-sm text-red-700 rounded-xl bg-red-50"
        >
          {error || bookingError}
        </div>
      )}
    </RideLayout>
  );
}

// import {
//   Minus,
//   Plus,
// } from "lucide-react";

// import {
//   useState,
// } from "react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
//   SectionHeading,
// } from "./components/RideUI";

// import {
//   formatMoney,
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// export default function MakeOffer() {
//   const navigate = useNavigate();

//   const {
//     booking,
//     updateBooking,
//   } = useRideV2();

//   const [amount, setAmount] = useState(
//     booking.offerPrice ||
//       booking.systemPrice,
//   );

//   const suggestions = [
//     Math.max(
//       100,
//       Math.round(
//         (booking.systemPrice - 1000) / 100,
//       ) * 100,
//     ),

//     Math.max(
//       100,
//       booking.systemPrice - 500,
//     ),

//     booking.systemPrice,
//   ].filter(
//     (value, index, values) =>
//       values.indexOf(value) === index,
//   );

//   const sendOffer = () => {
//     if (
//       !Number.isFinite(amount) ||
//       amount <= 0 ||
//       !booking.tier
//     ) {
//       return;
//     }

//     updateBooking({
//       offerPrice: amount,
//       counterPrice: 0,
//       status: "offer-pending",
//     });

//     navigate(
//       `${RIDE_V2_BASE}/offer-waiting`,
//     );
//   };

//   return (
//     <RideLayout
//       mapHeight={350}
//       editableRoute={false}
//       backTo={`${RIDE_V2_BASE}/confirm`}
//       footer={
//         <>
//           <RideButton
//             disabled={
//               amount <= 0 ||
//               !booking.tier
//             }
//             onClick={sendOffer}
//           >
//             Send Offer
//           </RideButton>

//           <RideButton
//             variant="outline"
//             onClick={() => {
//               updateBooking({
//                 offerPrice:
//                   booking.systemPrice,
//                 agreedPrice:
//                   booking.systemPrice,
//                 status: "searching",
//               });

//               navigate(
//                 `${RIDE_V2_BASE}/searching`,
//               );
//             }}
//           >
//             Keep System Price
//           </RideButton>
//         </>
//       }
//     >
//       <SectionHeading
//         title="Make an Offer"
//         description="Offer a different amount. The driver can accept or counter once."
//       />

//       <div className="px-4 py-6 bg-white shadow-sm rounded-2xl">
//         <p className="text-center text-xs text-[#817993]">
//           Your offer
//         </p>

//         <div className="flex items-center justify-center gap-5 mt-4">
//           <button
//             type="button"
//             aria-label="Decrease offer"
//             onClick={() =>
//               setAmount((previous) =>
//                 Math.max(
//                   100,
//                   previous - 100,
//                 ),
//               )
//             }
//             className="
//               flex h-10 w-10
//               items-center justify-center
//               rounded-full bg-[#F4F2F6]
//               text-[#6E43A3]
//             "
//           >
//             <Minus size={20} />
//           </button>

//           <span className="text-[32px] font-bold text-[#6E43A3]">
//             {formatMoney(amount)}
//           </span>

//           <button
//             type="button"
//             aria-label="Increase offer"
//             onClick={() =>
//               setAmount(
//                 (previous) =>
//                   previous + 100,
//               )
//             }
//             className="
//               flex h-10 w-10
//               items-center justify-center
//               rounded-full bg-[#F4F2F6]
//               text-[#6E43A3]
//             "
//           >
//             <Plus size={20} />
//           </button>
//         </div>

//         <div className="flex flex-wrap justify-center gap-2 mt-5">
//           {suggestions.map((price) => (
//             <button
//               key={price}
//               type="button"
//               onClick={() =>
//                 setAmount(price)
//               }
//               className={`
//                 rounded-full border
//                 px-4 py-2
//                 text-xs font-semibold
//                 ${
//                   price === amount
//                     ? "border-[#6E43A3] bg-[#6E43A3] text-white"
//                     : "border-[#E8E4EB] bg-white"
//                 }
//               `}
//             >
//               {formatMoney(price)}
//             </button>
//           ))}
//         </div>
//       </div>

//       <div className="flex items-center justify-between mt-5">
//         <span className="text-xs text-[#817993]">
//           System price
//         </span>

//         <span className="text-sm font-bold">
//           {formatMoney(
//             booking.systemPrice,
//           )}
//         </span>
//       </div>
//     </RideLayout>
//   );
// }