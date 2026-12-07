import {
  Check,
  ChevronDown,
} from "lucide-react";

import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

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
  getVehicleKinds,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function ChooseVehicleKind() {
  const navigate = useNavigate();

  const {
    booking,
    selectVehicleKind,
  } = useRideV2();

  const [open, setOpen] =
    useState(true);

  const kinds = getVehicleKinds(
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
          disabled={!selectedKind}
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
        description="Kinds are listed by category"
      />

      <div
        className="flex items-center gap-3 p-3 bg-white shadow-sm  rounded-xl"
      >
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
          className="
            flex h-[52px] w-full
            items-center justify-between
            rounded-xl border
            border-[#6E43A3]
            px-4 text-sm
          "
        >
          {selectedKind?.name ??
            "Select vehicle kind"}

          <ChevronDown
            size={18}
            className={`
              text-[#6E43A3]
              transition-transform
              ${open ? "rotate-180" : ""}
            `}
          />
        </button>

        <AnimatePresence>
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
              className="mt-3 overflow-hidden bg-white shadow-sm  rounded-xl"
            >
              {kinds.map((kind) => {
                const selected =
                  kind.id ===
                  booking.vehicleKindId;

                return (
                  <button
                    key={kind.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      selectVehicleKind(
                        kind.id,
                      )
                    }
                    className={`
                      flex min-h-[54px]
                      w-full items-center
                      gap-2 px-4 text-left
                      ${
                        selected
                          ? "bg-[#F0E9FA]"
                          : "bg-white"
                      }
                    `}
                  >
                    <span className="flex-1 text-sm font-medium">
                      {kind.name}
                    </span>

                    <span className="text-xs text-[#817993]">
                      {kind.seats} seats
                    </span>

                    {selected && (
                      <Check
                        size={16}
                        className="text-[#6E43A3]"
                      />
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </RideLayout>
  );
}