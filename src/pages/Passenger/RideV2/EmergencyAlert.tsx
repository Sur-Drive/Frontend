import {
  AlertTriangle,
  ShieldAlert,
  UsersRound,
  MapPin,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  InfoBanner,
} from "./components/RideUI";

import {
  WaitingState,
} from "./components/RideScreens";

import {
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function EmergencyAlert() {
  const navigate = useNavigate();

  const {
    updateBooking,
  } = useRideV2();

  return (
    <RideLayout
      mapHeight={310}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/emergency`}
      footer={
        <>
          <RideButton
            variant="danger"
            onClick={() => {
              window.location.href =
                "tel:112";
            }}
          >
            Call Emergency Services
          </RideButton>

          <RideButton
            variant="outline"
            onClick={() => {
              updateBooking({
                vehicleMatched: false,
                status: "cancelled",
              });

              navigate(
                `${RIDE_V2_BASE}/confirm`,
                { replace: true },
              );
            }}
          >
            I'm Safe — Exit Preview
          </RideButton>
        </>
      }
    >
      <WaitingState
        danger
        icon={<AlertTriangle size={32} />}
        title="Vehicle mismatch reported"
        description="You reported that the driver or vehicle does not match. Do not board the vehicle."
      >
        <div className="p-4 space-y-4 bg-white shadow-sm rounded-xl">
          <div className="flex items-center gap-3 text-sm">
            <ShieldAlert
              size={21}
              className="shrink-0 text-[#F05D3B]"
            />

            SurDrive safety team notification
            — pending integration
          </div>

          <div className="flex items-center gap-3 text-sm">
            <UsersRound
              size={21}
              className="shrink-0 text-[#F05D3B]"
            />

            Emergency contact notification
            — pending integration
          </div>

          <div className="flex items-center gap-3 text-sm">
            <MapPin
              size={21}
              className="shrink-0 text-[#F05D3B]"
            />

            Live location sharing
            — not activated
          </div>
        </div>

        <div className="mt-4">
          <InfoBanner variant="danger">
            This is a frontend preview.
            No SOS alert has been transmitted.
          </InfoBanner>
        </div>
      </WaitingState>
    </RideLayout>
  );
}