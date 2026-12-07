import {
  Clock3,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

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

export default function OfferWaiting() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
    assignPreviewDriver,
  } = useRideV2();

  const [seconds, setSeconds] =
    useState(45);

  useEffect(() => {
    const timer = window.setInterval(
      () => {
        setSeconds((previous) =>
          Math.max(0, previous - 1),
        );
      },
      1000,
    );

    return () =>
      window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (seconds !== 0) return;

    updateBooking({
      status: "searching",
      agreedPrice: booking.systemPrice,
    });

    navigate(
      `${RIDE_V2_BASE}/next-driver`,
      { replace: true },
    );
  }, [
    seconds,
    booking.systemPrice,
    navigate,
    updateBooking,
  ]);

  const simulateCounter = () => {
    const counter = Math.max(
      booking.offerPrice,
      Math.round(
        (
          booking.offerPrice +
          booking.systemPrice
        ) / 200,
      ) * 100,
    );

    updateBooking({
      counterPrice: counter,
      status: "counter-offer",
    });

    navigate(
      `${RIDE_V2_BASE}/counter-offer`,
    );
  };

  return (
    <RideLayout
      mapHeight={365}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/confirm`}
      footer={
        <RideButton
          variant="danger"
          onClick={() => {
            updateBooking({
              status: "cancelled",
            });

            navigate(
              `${RIDE_V2_BASE}/confirm`,
              { replace: true },
            );
          }}
        >
          Cancel Request
        </RideButton>
      }
    >
      <WaitingState
        icon={<Clock3 size={30} />}
        title="Waiting for the driver"
        description="Your offer went to the nearest matching driver. They have 45 seconds to accept or send one final counter-offer."
      >
        <p className="mb-4 text-center text-lg font-bold text-[#6E43A3]">
          00:{String(seconds).padStart(2, "0")}
        </p>

        <div className="h-1.5 overflow-hidden rounded-full bg-[#F0E9FA]">
          <div
            style={{
              width: `${(seconds / 45) * 100}%`,
            }}
            className="h-full rounded-full bg-[#6E43A3] transition-all"
          />
        </div>

        <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
          <PriceRow
            label="Your offer"
            value={formatMoney(
              booking.offerPrice,
            )}
            highlighted
          />

          <PriceRow
            label="System price"
            value={formatMoney(
              booking.systemPrice,
            )}
          />
        </div>

        {/* FRONTEND PREVIEW ONLY */}

        <div className="p-3 mt-4 border border-dashed rounded-xl">
          <p className="mb-3 text-xs text-gray-500">
            Preview driver responses
          </p>

          <div className="space-y-2">
            <RideButton
              variant="outline"
              onClick={() => {
                assignPreviewDriver(
                  booking.offerPrice,
                );

                navigate(
                  `${RIDE_V2_BASE}/driver-assigned`,
                  { replace: true },
                );
              }}
            >
              Simulate Acceptance
            </RideButton>

            <RideButton
              variant="outline"
              onClick={simulateCounter}
            >
              Simulate Counter-offer
            </RideButton>

            <RideButton
              variant="outline"
              onClick={() => {
                updateBooking({
                  status: "searching",
                  agreedPrice:
                    booking.systemPrice,
                });

                navigate(
                  `${RIDE_V2_BASE}/next-driver`,
                  { replace: true },
                );
              }}
            >
              Simulate Decline
            </RideButton>
          </div>
        </div>
      </WaitingState>
    </RideLayout>
  );
}