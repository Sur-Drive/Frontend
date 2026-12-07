import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
  InfoBanner,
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

export default function DriverArrived() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  return (
    <RideLayout
      mapHeight={350}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/driver-en-route`}
      footer={
        <>
          <RideButton
            disabled={!booking.driver}
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/verify`,
              )
            }
          >
            Verify Your Ride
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
      <SectionHeading
        title="Driver Arrived"
        description="Your driver is waiting at your pickup location."
      />

      {booking.driver && (
        <DriverDetailsCard
          driver={booking.driver}
          tier={booking.tier?.name}
        />
      )}

      <div className="mt-5">
        <InfoBanner>
          Verify that the driver and vehicle
          match the details shown before
          entering the vehicle.
        </InfoBanner>
      </div>
    </RideLayout>
  );
}