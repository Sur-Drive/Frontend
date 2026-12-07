import {
  CreditCard,
  Wallet,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
  VehicleSample,
  InfoBanner,
} from "./components/RideUI";

import {
  CATEGORIES,
  VEHICLE_KINDS,
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function ConfirmRide() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  const category = CATEGORIES.find(
    (item) =>
      item.id === booking.category,
  );

  const kind = VEHICLE_KINDS.find(
    (item) =>
      item.id === booking.vehicleKindId,
  );

  const canRequest = Boolean(
    booking.tier &&
    kind &&
    booking.systemPrice > 0,
  );

  const requestRide = () => {
    if (!canRequest) return;

    updateBooking({
      status: "searching",
      agreedPrice: booking.systemPrice,
    });

    navigate(
      `${RIDE_V2_BASE}/searching`,
    );
  };

  return (
    <RideLayout
      mapHeight={350}
      backTo={`${RIDE_V2_BASE}/service-tier`}
      footer={
        <>
          <RideButton
            disabled={!canRequest}
            onClick={requestRide}
          >
            Request Ride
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
              {category?.name} ·{" "}
              {kind?.name}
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
              {formatMoney(
                booking.systemPrice,
              )}
            </p>
          </div>
        </div>

        <div className="my-4 border-t border-[#EFEDF1]" />

        <div className="flex items-center gap-3">
          <span className="text-[#6E43A3]">
            {booking.paymentMethod ===
            "wallet" ? (
              <Wallet size={19} />
            ) : (
              <CreditCard size={19} />
            )}
          </span>

          <span className="flex-1 text-sm font-medium">
            {booking.paymentMethod ===
            "wallet"
              ? "SurDrive Wallet"
              : "MasterCard •••• 4412"}
          </span>

          <button
            type="button"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/payment-method`,
              )
            }
            className="text-xs font-semibold text-[#6E43A3]"
          >
            Change
          </button>
        </div>
      </div>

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