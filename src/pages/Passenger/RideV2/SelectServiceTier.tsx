import {
  RefreshCw,
} from "lucide-react";

import {
  motion,
} from "framer-motion";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
  SelectionCard,
  InfoBanner,
  VehicleIcon,
} from "./components/RideUI";

import {
  CATEGORIES,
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
  useRideEstimates,
} from "../../../hooks/passenger/rideV2/useRideEstimates";

export default function SelectServiceTier() {
  const navigate = useNavigate();

  const {
    ride,
    setEstimatedFare,
  } = usePassengerRide();

  const {
    booking,
    selectTier,
  } = useRideV2();

  const {
    tiers,
    loading,
    error,
    warning,
    estimateKey,
    refresh,
  } = useRideEstimates(
    ride,
    booking,
  );

  const category = CATEGORIES.find(
    (item) =>
      item.id === booking.category,
  );

  const kind = booking.vehicleKind;

  const selectedTier = tiers.find(
    (tier) =>
      tier.id === booking.tier?.id &&
      tier.price === booking.tier?.price &&
      booking.tier?.estimateKey === estimateKey,
  );

  const canContinue =
    Boolean(kind && selectedTier) &&
    !loading &&
    !error;

  return (
    <RideLayout
      mapHeight={310}
      backTo={`${RIDE_V2_BASE}/vehicle-kind`}
      footer={
        <RideButton
          disabled={!canContinue}
          onClick={() =>
            navigate(
              `${RIDE_V2_BASE}/confirm`,
            )
          }
        >
          Continue
        </RideButton>
      }
    >
      <SectionHeading
        title="Select Service Tier"
        description="Choose the comfort and price that suit you"
      />

      <div className="flex items-center gap-3 p-3 mb-4 bg-white shadow-sm rounded-xl">
        <span className="text-[#6E43A3]">
          <VehicleIcon
            category={booking.category}
            size={20}
          />
        </span>

        <p className="flex-1 text-sm font-semibold">
          {category?.name} · {kind?.name}
        </p>

        <button
          type="button"
          onClick={() =>
            navigate(
              `${RIDE_V2_BASE}/vehicle-kind`,
            )
          }
          className="text-xs font-semibold text-[#6E43A3]"
        >
          Change
        </button>
      </div>

      {loading && (
        <div
          role="status"
          className="space-y-3"
        >
          <p className="text-xs text-[#817993]">
            Calculating fares for your trip...
          </p>

          {Array.from({
            length:
              booking.category === "sedan"
                ? 3
                : 2,
          }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-4 bg-white shadow-sm rounded-xl animate-pulse"
            >
              <div className="h-11 w-11 rounded-xl bg-[#EEEAF4]" />

              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 rounded bg-[#EEEAF4]" />

                <div className="h-2 w-32 rounded bg-[#F3F0F7]" />
              </div>

              <div className="h-4 w-16 rounded bg-[#EEEAF4]" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="p-5 text-center bg-white shadow-sm rounded-xl"
        >
          <p className="text-sm font-semibold">
            Unable to calculate fares
          </p>

          <p className="mt-2 text-xs text-[#817993]">
            {error}
          </p>

          <button
            type="button"
            onClick={refresh}
            className="mx-auto mt-4 flex items-center gap-2 text-sm font-semibold text-[#6E43A3]"
          >
            <RefreshCw size={15} />

            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {tiers.map((tier, index) => (
            <motion.div
              key={tier.id}
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: index * 0.07,
                duration: 0.25,
              }}
            >
              <SelectionCard
                selected={
                  selectedTier?.id === tier.id
                }
                onClick={() => {
                  selectTier(tier);

                  setEstimatedFare(
                    tier.price,
                  );
                }}
              >
                <span
                  className={`
                    flex h-11 w-11
                    shrink-0 items-center
                    justify-center rounded-xl
                    text-xl font-bold text-white
                    ${
                      tier.grade === "A"
                        ? "bg-[#6E43A3]"
                        : tier.grade === "B"
                          ? "bg-[#D6AC3D]"
                          : "bg-[#8D8994]"
                    }
                  `}
                >
                  {tier.grade}
                </span>

                <div className="flex-1 min-w-0">
                  <h3 className="text-[15px] font-bold">
                    {tier.name}
                  </h3>

                  <p className="mt-1 text-[11px] leading-4 text-[#817993]">
                    {tier.description}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <motion.p
                    key={tier.price}
                    initial={{
                      opacity: 0,
                      y: 4,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    className="text-[15px] font-bold"
                  >
                    {formatMoney(tier.price)}
                  </motion.p>

                  <p className="mt-1 text-[11px] text-[#817993]">
                    Estimated fare
                  </p>
                </div>
              </SelectionCard>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && warning && (
        <div className="mt-3">
          <InfoBanner>
            {warning}

            <button
              type="button"
              onClick={refresh}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </InfoBanner>
        </div>
      )}

      <div className="mt-5">
        <InfoBanner>
          {booking.category === "sedan"
            ? "Grade A is Comfort, Grade B is Economy and Grade C is Affordable."
            : `For ${category?.name}: Grade A is Comfort. Grade B or C is Economy.`}
        </InfoBanner>
      </div>
    </RideLayout>
  );
}

// import {
//   useNavigate,
// } from "react-router-dom";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
//   SectionHeading,
//   SelectionCard,
//   InfoBanner,
//   VehicleIcon,
// } from "./components/RideUI";

// import {
//   CATEGORIES,
//   VEHICLE_KINDS,
//   getServiceTiers,
//   formatMoney,
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// export default function SelectServiceTier() {
//   const navigate = useNavigate();

//   const {
//     booking,
//     selectTier,
//   } = useRideV2();

//   const tiers = getServiceTiers(
//     booking.category,
//   );

//   const category = CATEGORIES.find(
//     (item) =>
//       item.id === booking.category,
//   );

//   const kind = VEHICLE_KINDS.find(
//     (item) =>
//       item.id === booking.vehicleKindId,
//   );

//   return (
//     <RideLayout
//       mapHeight={310}
//       backTo={`${RIDE_V2_BASE}/vehicle-kind`}
//       footer={
//         <RideButton
//           disabled={
//             !booking.tier || !kind
//           }
//           onClick={() =>
//             navigate(
//               `${RIDE_V2_BASE}/confirm`,
//             )
//           }
//         >
//           Continue
//         </RideButton>
//       }
//     >
//       <SectionHeading
//         title="Select Service Tier"
//         description="Grade is set by each vehicle's latest assessment"
//       />

//       <div className="flex items-center gap-3 p-3 mb-4 bg-white shadow-sm rounded-xl">
//         <span className="text-[#6E43A3]">
//           <VehicleIcon
//             category={booking.category}
//             size={20}
//           />
//         </span>

//         <p className="flex-1 text-sm font-semibold">
//           {category?.name} ·{" "}
//           {kind?.name ??
//             "Select vehicle kind"}
//         </p>

//         <button
//           type="button"
//           onClick={() =>
//             navigate(
//               `${RIDE_V2_BASE}/vehicle-kind`,
//             )
//           }
//           className="text-xs font-semibold text-[#6E43A3]"
//         >
//           Change
//         </button>
//       </div>

//       <div className="space-y-3">
//         {tiers.map((tier) => (
//           <SelectionCard
//             key={tier.id}
//             selected={
//               booking.tier?.id === tier.id
//             }
//             onClick={() =>
//               selectTier(tier)
//             }
//           >
//             <span
//               className={`
//                 flex h-11 w-11
//                 shrink-0 items-center
//                 justify-center rounded-xl
//                 text-xl font-bold text-white
//                 ${
//                   tier.grade === "A"
//                     ? "bg-[#6E43A3]"
//                     : tier.grade === "B"
//                       ? "bg-[#D6AC3D]"
//                       : "bg-[#8D8994]"
//                 }
//               `}
//             >
//               {tier.grade}
//             </span>

//             <div className="flex-1 min-w-0">
//               <h3 className="text-[15px] font-bold">
//                 {tier.name}
//               </h3>

//               <p className="mt-1 text-[11px] leading-4 text-[#817993]">
//                 {tier.description}
//               </p>
//             </div>

//             <div className="text-right shrink-0">
//               <p className="text-[15px] font-bold">
//                 {formatMoney(tier.price)}
//               </p>

//               <p className="mt-1 text-[11px] text-[#817993]">
//                 {tier.eta} min away
//               </p>
//             </div>
//           </SelectionCard>
//         ))}
//       </div>

//       <div className="mt-5">
//         <InfoBanner>
//           {booking.category === "sedan"
//             ? "Grade A is Comfort, Grade B is Economy and Grade C is Affordable."
//             : `For ${category?.name}: Grade A is Comfort. Grade B or C is Economy.`}
//         </InfoBanner>
//       </div>
//     </RideLayout>
//   );
// }