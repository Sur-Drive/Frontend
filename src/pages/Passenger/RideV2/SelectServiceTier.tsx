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
  VEHICLE_KINDS,
  getServiceTiers,
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function SelectServiceTier() {
  const navigate = useNavigate();

  const {
    booking,
    selectTier,
  } = useRideV2();

  const tiers = getServiceTiers(
    booking.category,
  );

  const category = CATEGORIES.find(
    (item) =>
      item.id === booking.category,
  );

  const kind = VEHICLE_KINDS.find(
    (item) =>
      item.id === booking.vehicleKindId,
  );

  return (
    <RideLayout
      mapHeight={310}
      backTo={`${RIDE_V2_BASE}/vehicle-kind`}
      footer={
        <RideButton
          disabled={
            !booking.tier || !kind
          }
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
        description="Grade is set by each vehicle's latest assessment"
      />

      <div className="flex items-center gap-3 p-3 mb-4 bg-white shadow-sm rounded-xl">
        <span className="text-[#6E43A3]">
          <VehicleIcon
            category={booking.category}
            size={20}
          />
        </span>

        <p className="flex-1 text-sm font-semibold">
          {category?.name} ·{" "}
          {kind?.name ??
            "Select vehicle kind"}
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

      <div className="space-y-3">
        {tiers.map((tier) => (
          <SelectionCard
            key={tier.id}
            selected={
              booking.tier?.id === tier.id
            }
            onClick={() =>
              selectTier(tier)
            }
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
              <p className="text-[15px] font-bold">
                {formatMoney(tier.price)}
              </p>

              <p className="mt-1 text-[11px] text-[#817993]">
                {tier.eta} min away
              </p>
            </div>
          </SelectionCard>
        ))}
      </div>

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