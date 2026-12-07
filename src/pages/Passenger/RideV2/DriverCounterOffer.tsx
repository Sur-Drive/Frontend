import {
  ChevronRight,
  Star,
} from "lucide-react";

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
  PREVIEW_DRIVER,
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function DriverCounterOffer() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
    assignPreviewDriver,
  } = useRideV2();

  return (
    <RideLayout
      mapHeight={350}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/confirm`}
      footer={
        <>
          <RideButton
            disabled={
              booking.counterPrice <= 0
            }
            onClick={() => {
              assignPreviewDriver(
                booking.counterPrice,
              );

              navigate(
                `${RIDE_V2_BASE}/driver-assigned`,
                { replace: true },
              );
            }}
          >
            Accept{" "}
            {formatMoney(
              booking.counterPrice,
            )}
          </RideButton>

          <RideButton
            variant="outline"
            onClick={() => {
              updateBooking({
                agreedPrice:
                  booking.systemPrice,
                status: "searching",
              });

              navigate(
                `${RIDE_V2_BASE}/next-driver`,
                { replace: true },
              );
            }}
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
          <DriverAvatar
            src={PREVIEW_DRIVER.avatar}
          />

          <div className="flex-1">
            <p className="text-sm font-semibold">
              {PREVIEW_DRIVER.name}
            </p>

            <p className="mt-1 text-xs text-[#817993]">
              {booking.category.toUpperCase()} ·
              Grade {booking.tier?.grade}
            </p>
          </div>

          <span className="flex items-center gap-1 rounded bg-[#FFF8E8] px-2 py-1 text-xs text-[#C7A047]">
            <Star size={12} fill="currentColor" />
            4.9
          </span>
        </div>

        <div className="my-4 border-t border-[#EFEDF1]" />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-[#817993]">
              Your offer
            </p>

            <p className="mt-1 text-xl font-bold">
              {formatMoney(
                booking.offerPrice,
              )}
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
              {formatMoney(
                booking.counterPrice,
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <InfoBanner variant="warning">
          If you decline, the request moves
          to the next driver at the system
          price of{" "}
          {formatMoney(
            booking.systemPrice,
          )}
          . You can offer again.
        </InfoBanner>
      </div>
    </RideLayout>
  );
}