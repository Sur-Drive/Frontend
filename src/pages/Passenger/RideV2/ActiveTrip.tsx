import {
  ShieldAlert,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
} from "./components/RideUI";

import {
  DriverDetailsCard,
  PriceRow,
} from "./components/RideScreens";

import {
  RIDE_V2_BASE,
  formatMoney,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function ActiveTrip() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  return (
    <RideLayout
      mapHeight={400}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/active-trip`}
      footer={
        <>
          <RideButton
            variant="outline"
            onClick={() => {
              updateBooking({
                status: "completed",
              });

              navigate(
                `${RIDE_V2_BASE}/completed`,
                { replace: true },
              );
            }}
          >
            Simulate Trip Completion
          </RideButton>

          <RideButton
            variant="danger"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/emergency`,
              )
            }
          >
            <ShieldAlert
              size={18}
              className="mr-2"
            />

            Emergency Assistance
          </RideButton>
        </>
      }
    >
      <SectionHeading
        title="Trip in Progress"
        description="You're on your way to your destination."
      />

      {booking.driver && (
        <DriverDetailsCard
          driver={booking.driver}
          tier={booking.tier?.name}
        />
      )}

      <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
        <PriceRow
          label="Agreed fare"
          value={formatMoney(
            booking.agreedPrice,
          )}
          highlighted
        />
      </div>
    </RideLayout>
  );
}