import {
  Check,
  ChevronDown,
  RefreshCw,
  Box,
} from "lucide-react";

import { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
  VehicleIcon,
} from "./components/RideUI";

import {
  CATEGORIES,
  RIDE_V2_BASE,
} from "./rideV2.config";

import { useRideV2 } from "./RideV2Context";

import {
  useVehicleKinds,
} from "../../../hooks/passenger/rideV2/useVehicleKinds";

export default function ChooseVehicleKind() {
  const navigate = useNavigate();

  const {
    booking,
    selectVehicleKind,
  } = useRideV2();

  const [open, setOpen] = useState(true);

  const {
    kinds,
    loading,
    error,
    refresh,
  } = useVehicleKinds(
    booking.category,
    booking.extraLarge,
  );

  const selectedKind = kinds.find(
    (kind) =>
      kind.id === booking.vehicleKindId,
  );

  const category = CATEGORIES.find(
    (item) =>
      item.id === booking.category,
  );

  return (
    <RideLayout
      mapHeight={260}
      backTo={`${RIDE_V2_BASE}/category`}
      footer={
        <RideButton
          disabled={
            loading ||
            Boolean(error) ||
            !selectedKind
          }
          onClick={() =>
            navigate(
              `${RIDE_V2_BASE}/service-tier`,
            )
          }
        >
          Continue
        </RideButton>
      }
    >
      <SectionHeading
        title="Choose Vehicle Kind"
        description="Select the vehicle that fits your trip"
      />

      <div className="flex items-center gap-3 p-3 bg-white shadow-sm rounded-xl">
        <span className="text-[#6E43A3]">
          <VehicleIcon
            category={booking.category}
            size={20}
          />
        </span>

        <span className="flex-1 text-sm font-semibold">
          {category?.name}

          {booking.extraLarge
            ? " · Extra Large"
            : ""}
        </span>

        <button
          type="button"
          onClick={() =>
            navigate(
              `${RIDE_V2_BASE}/category`,
            )
          }
          className="text-xs font-semibold text-[#6E43A3]"
        >
          Change
        </button>
      </div>

      <div className="mt-6">
        <label className="mb-3 block text-[13px] text-[#817993]">
          Vehicle kind
        </label>

        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex h-[52px] w-full items-center justify-between rounded-xl border border-[#6E43A3] px-4 text-sm"
        >
          {selectedKind?.name ??
            "Select vehicle kind"}

          <motion.span
            animate={{
              rotate: open ? 180 : 0,
            }}
          >
            <ChevronDown
              size={18}
              className="text-[#6E43A3]"
            />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{
                opacity: 0,
                height: 0,
              }}
              animate={{
                opacity: 1,
                height: "auto",
              }}
              exit={{
                opacity: 0,
                height: 0,
              }}
              transition={{
                duration: 0.25,
              }}
              className="mt-3 overflow-hidden bg-white shadow-sm rounded-xl"
            >
              {loading &&
                Array.from({
                  length: 4,
                }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 px-4 py-4 animate-pulse"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-32 rounded bg-[#EEEAF4]" />

                      <div className="h-2 w-24 rounded bg-[#F3F0F7]" />
                    </div>

                    <div className="h-3 w-12 rounded bg-[#EEEAF4]" />
                  </div>
                ))}

              {!loading && error && (
                <div
                  role="alert"
                  className="p-5 text-center"
                >
                  <p className="text-sm font-semibold">
                    Unable to load vehicles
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

              {!loading &&
                !error &&
                kinds.length === 0 && (
                  <div className="p-5 text-center">
                    <p className="text-sm font-semibold">
                      No matching vehicle kinds
                    </p>

                    <p className="mt-2 text-xs text-[#817993]">
                      Try another category or change
                      your Extra Large preference.
                    </p>
                  </div>
                )}

              {!loading &&
                !error &&
                kinds.map((kind, index) => {
                  const selected =
                    kind.id ===
                    booking.vehicleKindId;

                  return (
                    <motion.button
                      key={kind.id}
                      type="button"
                      aria-pressed={selected}
                      initial={{
                        opacity: 0,
                        y: 8,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        delay: Math.min(
                          index * 0.04,
                          0.2,
                        ),
                      }}
                      whileTap={{
                        scale: 0.985,
                      }}
                      onClick={() =>
                        selectVehicleKind(kind)
                      }
                      className={`
                        relative flex min-h-[72px]
                        w-full items-center gap-3
                        px-4 py-3 text-left
                        border-b border-[#F4F1F7]
                        last:border-b-0
                        ${
                          selected
                            ? "bg-[#F0E9FA]"
                            : "bg-white"
                        }
                      `}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">
                          {kind.name}
                        </p>

                        <div className="mt-1 flex items-center gap-1 text-[11px] text-[#817993]">
                          <Box size={12} />

                          {kind.standardBoxes} standard boxes
                        </div>
                      </div>

                      <span className="text-xs text-[#817993]">
                        {kind.minSeats === kind.maxSeats
                          ? kind.maxSeats
                          : kind.seatRange} seats
                      </span>

                      <span className="w-4 shrink-0">
                        {selected && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="block"
                          >
                            <Check
                              size={16}
                              className="text-[#6E43A3]"
                            />
                          </motion.span>
                        )}
                      </span>
                    </motion.button>
                  );
                })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RideLayout>
  );
}

// import {
//   Check,
//   ChevronDown,
// } from "lucide-react";

// import {
//   useState,
// } from "react";

// import {
//   useNavigate,
// } from "react-router-dom";

// import {
//   AnimatePresence,
//   motion,
// } from "framer-motion";

// import RideLayout from "./components/RideLayout";

// import {
//   RideButton,
//   SectionHeading,
//   VehicleIcon,
// } from "./components/RideUI";

// import {
//   CATEGORIES,
//   getVehicleKinds,
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import {
//   useRideV2,
// } from "./RideV2Context";

// export default function ChooseVehicleKind() {
//   const navigate = useNavigate();

//   const {
//     booking,
//     selectVehicleKind,
//   } = useRideV2();

//   const [open, setOpen] =
//     useState(true);

//   const kinds = getVehicleKinds(
//     booking.category,
//     booking.extraLarge,
//   );

//   const selectedKind = kinds.find(
//     (kind) =>
//       kind.id === booking.vehicleKindId,
//   );

//   const category = CATEGORIES.find(
//     (item) =>
//       item.id === booking.category,
//   );

//   return (
//     <RideLayout
//       mapHeight={260}
//       backTo={`${RIDE_V2_BASE}/category`}
//       footer={
//         <RideButton
//           disabled={!selectedKind}
//           onClick={() =>
//             navigate(
//               `${RIDE_V2_BASE}/service-tier`,
//             )
//           }
//         >
//           Continue
//         </RideButton>
//       }
//     >
//       <SectionHeading
//         title="Choose Vehicle Kind"
//         description="Kinds are listed by category"
//       />

//       <div
//         className="flex items-center gap-3 p-3 bg-white shadow-sm rounded-xl"
//       >
//         <span className="text-[#6E43A3]">
//           <VehicleIcon
//             category={booking.category}
//             size={20}
//           />
//         </span>

//         <span className="flex-1 text-sm font-semibold">
//           {category?.name}
//           {booking.extraLarge
//             ? " · Extra Large"
//             : ""}
//         </span>

//         <button
//           type="button"
//           onClick={() =>
//             navigate(
//               `${RIDE_V2_BASE}/category`,
//             )
//           }
//           className="text-xs font-semibold text-[#6E43A3]"
//         >
//           Change
//         </button>
//       </div>

//       <div className="mt-6">
//         <label className="mb-3 block text-[13px] text-[#817993]">
//           Vehicle kind
//         </label>

//         <button
//           type="button"
//           aria-expanded={open}
//           onClick={() => setOpen(!open)}
//           className="
//             flex h-[52px] w-full
//             items-center justify-between
//             rounded-xl border
//             border-[#6E43A3]
//             px-4 text-sm
//           "
//         >
//           {selectedKind?.name ??
//             "Select vehicle kind"}

//           <ChevronDown
//             size={18}
//             className={`
//               text-[#6E43A3]
//               transition-transform
//               ${open ? "rotate-180" : ""}
//             `}
//           />
//         </button>

//         <AnimatePresence>
//           {open && (
//             <motion.div
//               initial={{
//                 opacity: 0,
//                 height: 0,
//               }}
//               animate={{
//                 opacity: 1,
//                 height: "auto",
//               }}
//               exit={{
//                 opacity: 0,
//                 height: 0,
//               }}
//               className="mt-3 overflow-hidden bg-white shadow-sm rounded-xl"
//             >
//               {kinds.map((kind) => {
//                 const selected =
//                   kind.id ===
//                   booking.vehicleKindId;

//                 return (
//                   <button
//                     key={kind.id}
//                     type="button"
//                     aria-pressed={selected}
//                     onClick={() =>
//                       selectVehicleKind(
//                         kind.id,
//                       )
//                     }
//                     className={`
//                       flex min-h-[54px]
//                       w-full items-center
//                       gap-2 px-4 text-left
//                       ${
//                         selected
//                           ? "bg-[#F0E9FA]"
//                           : "bg-white"
//                       }
//                     `}
//                   >
//                     <span className="flex-1 text-sm font-medium">
//                       {kind.name}
//                     </span>

//                     <span className="text-xs text-[#817993]">
//                       {kind.seats} seats
//                     </span>

//                     {selected && (
//                       <Check
//                         size={16}
//                         className="text-[#6E43A3]"
//                       />
//                     )}
//                   </button>
//                 );
//               })}
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </RideLayout>
//   );
// }