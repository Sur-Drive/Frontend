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

export default function DriverEnRoute() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  return (
    <RideLayout
      mapHeight={380}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/driver-assigned`}
      footer={
        <>
          <RideButton
            disabled={!booking.driver}
            variant="outline"
            onClick={() => {
              updateBooking({
                status: "arrived",
              });

              navigate(
                `${RIDE_V2_BASE}/driver-arrived`,
                { replace: true },
              );
            }}
          >
            Simulate Driver Arrival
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
        title="Driver On the Way"
        description="Your driver is heading to your pickup location."
      />

      {booking.driver && (
        <DriverDetailsCard
          driver={booking.driver}
          tier={booking.tier?.name}
        />
      )}

      <div className="mt-4">
        <InfoBanner>
          Please be ready at your selected
          pickup location.
        </InfoBanner>
      </div>
    </RideLayout>
  );
}