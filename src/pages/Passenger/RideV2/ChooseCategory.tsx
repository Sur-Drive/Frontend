import {
  UsersRound,
  Box,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
  SelectionCard,
  RadioIndicator,
  VehicleSample,
} from "./components/RideUI";

import {
  CATEGORIES,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function ChooseCategory() {
  const navigate = useNavigate();

  const {
    booking,
    selectCategory,
    toggleExtraLarge,
  } = useRideV2();

  return (
    <RideLayout
      mapHeight={260}
      backTo={`${RIDE_V2_BASE}/book`}
      footer={
        <RideButton
          onClick={() =>
            navigate(
              `${RIDE_V2_BASE}/vehicle-kind`,
            )
          }
        >
          Continue
        </RideButton>
      }
    >
      <SectionHeading
        title="Choose Category"
        description={
          booking.extraLarge
            ? "Extra Large shows vehicles with more than 6 seats"
            : "Pick the vehicle type that fits your trip"
        }
      />

      <div className="space-y-3">
        {CATEGORIES.map((category) => {
          const selected =
            booking.category ===
            category.id;

          const disabled =
            booking.extraLarge &&
            category.id === "sedan";

          return (
            <SelectionCard
              key={category.id}
              selected={selected}
              disabled={disabled}
              onClick={() =>
                selectCategory(
                  category.id,
                )
              }
            >
              <VehicleSample
                category={category.id}
                selected={selected}
              />

              <div className="flex-1 min-w-0">
                <h3 className="text-[16px] font-bold">
                  {category.name}
                </h3>

                <div className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#817993]">
                  <UsersRound size={14} />

                  {booking.extraLarge &&
                  category.id === "suv"
                    ? "7 passengers or more"
                    : category.passengers}
                </div>

                <div className="mt-1 flex items-center gap-1.5 text-[12px] text-[#817993]">
                  <Box size={14} />

                  {category.luggage}
                </div>
              </div>

              <RadioIndicator
                selected={selected}
              />
            </SelectionCard>
          );
        })}
      </div>

      <div
        className="
          mt-5 flex items-center
          justify-between gap-3
          rounded-[14px] bg-white
          p-3 shadow-sm
        "
      >
        <div>
          <h3 className="text-sm font-bold">
            Extra Large
          </h3>

          <p className="mt-1 text-[12px] text-[#817993]">
            More than 6 seats · SUV or Bus only
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-label="Extra Large vehicles"
          aria-checked={booking.extraLarge}
          onClick={() =>
            toggleExtraLarge(
              !booking.extraLarge,
            )
          }
          className={`
            relative h-7 w-[47px]
            shrink-0 rounded-full
            transition-colors
            ${
              booking.extraLarge
                ? "bg-[#6E43A3]"
                : "bg-[#C8C7D2]"
            }
          `}
        >
          <span
            className={`
              absolute top-[3px]
              h-[22px] w-[22px]
              rounded-full bg-white
              shadow-sm transition-all
              ${
                booking.extraLarge
                  ? "left-[22px]"
                  : "left-[3px]"
              }
            `}
          />
        </button>
      </div>
    </RideLayout>
  );
}