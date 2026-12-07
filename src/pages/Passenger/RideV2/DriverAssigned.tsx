import {
  ChevronRight,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  toast,
} from "sonner";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
} from "./components/RideUI";

import {
  DriverDetailsCard,
} from "./components/RideScreens";

import {
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function DriverAssigned() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  if (!booking.driver) {
    return (
      <RideLayout
        footer={
          <RideButton
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/confirm`,
              )
            }
          >
            Return to Booking
          </RideButton>
        }
      >
        No driver has been assigned.
      </RideLayout>
    );
  }

  return (
    <RideLayout
      mapHeight={400}
      showRouteCard={false}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/driver-assigned`}
      footer={
        <>
          <RideButton
            variant="outline"
            onClick={() => {
              updateBooking({
                status: "en-route",
              });

              navigate(
                `${RIDE_V2_BASE}/driver-en-route`,
                { replace: true },
              );
            }}
          >
            Preview Driver On the Way
          </RideButton>

          <RideButton
            variant="danger"
            onClick={() => {
              updateBooking({
                status: "cancelled",
              });

              navigate(
                `${RIDE_V2_BASE}/confirm`,
              );
            }}
          >
            Cancel Ride
          </RideButton>
        </>
      }
    >
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-[20px] font-bold">
          Driver Assigned
        </h1>

        <span className="rounded-md bg-[#F0E9FA] px-2.5 py-1.5 text-xs font-medium text-[#6E43A3]">
          5 min away
        </span>
      </div>

      <DriverDetailsCard
        driver={booking.driver}
        tier={booking.tier?.name}
      />

      <button
        type="button"
        onClick={() =>
          toast.info(
            "Live trip sharing requires an active backend ride.",
          )
        }
        className="flex items-center justify-between w-full p-4 mt-4 text-sm font-medium bg-white shadow-sm  rounded-xl"
      >
        Share Trip Live Status

        <ChevronRight
          size={17}
          className="text-[#817993]"
        />
      </button>
    </RideLayout>
  );
}