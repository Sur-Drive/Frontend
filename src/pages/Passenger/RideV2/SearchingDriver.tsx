import {
  CarFront,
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

export default function SearchingDriver() {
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
        icon={<CarFront size={30} />}
        title={
          seconds > 0
            ? "Searching for a driver"
            : "No driver accepted yet"
        }
        description={
          seconds > 0
            ? "Finding the nearest available driver that matches your selected vehicle."
            : "Try searching again or change your ride selection."
        }
      >
        <p className="text-center text-lg font-bold text-[#6E43A3]">
          00:{String(seconds).padStart(2, "0")}
        </p>

        <div className="p-3 mt-5 bg-white shadow-sm rounded-xl">
          <PriceRow
            label="Your fare"
            value={formatMoney(
              booking.agreedPrice ||
                booking.systemPrice,
            )}
            highlighted
          />
        </div>

        {seconds === 0 && (
          <RideButton
            className="mt-4"
            variant="outline"
            onClick={() =>
              setSeconds(45)
            }
          >
            Search Again
          </RideButton>
        )}

        <RideButton
          className="mt-4"
          variant="outline"
          onClick={() => {
            assignPreviewDriver(
              booking.agreedPrice ||
                booking.systemPrice,
            );

            navigate(
              `${RIDE_V2_BASE}/driver-assigned`,
              { replace: true },
            );
          }}
        >
          Simulate Driver Assignment
        </RideButton>
      </WaitingState>
    </RideLayout>
  );
}