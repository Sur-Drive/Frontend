import {
  CarFront,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
} from "./components/RideUI";

import {
  WaitingState,
  PriceRow,
} from "./components/RideScreens";

import {
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function NextDriver() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  return (
    <RideLayout
      mapHeight={365}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/confirm`}
      footer={
        <>
          <RideButton
            variant="outline"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/make-offer`,
              )
            }
          >
            Make Another Offer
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
            Cancel Request
          </RideButton>
        </>
      }
    >
      <WaitingState
        icon={<CarFront size={30} />}
        title="Finding the next driver"
        description="The offer was not agreed. Your request is going to the next driver at the system price."
      >
        <div className="p-3 bg-white shadow-sm rounded-xl">
          <PriceRow
            label="Your offer (not agreed)"
            value={formatMoney(
              booking.offerPrice,
            )}
          />

          <PriceRow
            label="Now requesting at"
            value={formatMoney(
              booking.systemPrice,
            )}
            highlighted
          />
        </div>

        <RideButton
          className="mt-4"
          variant="outline"
          onClick={() =>
            navigate(
              `${RIDE_V2_BASE}/searching`,
              { replace: true },
            )
          }
        >
          Preview Next Driver Search
        </RideButton>
      </WaitingState>
    </RideLayout>
  );
}