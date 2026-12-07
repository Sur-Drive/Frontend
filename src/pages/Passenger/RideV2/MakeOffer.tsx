import {
  Minus,
  Plus,
} from "lucide-react";

import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import RideLayout from "./components/RideLayout";

import {
  RideButton,
  SectionHeading,
} from "./components/RideUI";

import {
  formatMoney,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function MakeOffer() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  const [amount, setAmount] = useState(
    booking.offerPrice ||
      booking.systemPrice,
  );

  const suggestions = [
    Math.max(
      100,
      Math.round(
        (booking.systemPrice - 1000) / 100,
      ) * 100,
    ),

    Math.max(
      100,
      booking.systemPrice - 500,
    ),

    booking.systemPrice,
  ].filter(
    (value, index, values) =>
      values.indexOf(value) === index,
  );

  const sendOffer = () => {
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !booking.tier
    ) {
      return;
    }

    updateBooking({
      offerPrice: amount,
      counterPrice: 0,
      status: "offer-pending",
    });

    navigate(
      `${RIDE_V2_BASE}/offer-waiting`,
    );
  };

  return (
    <RideLayout
      mapHeight={350}
      editableRoute={false}
      backTo={`${RIDE_V2_BASE}/confirm`}
      footer={
        <>
          <RideButton
            disabled={
              amount <= 0 ||
              !booking.tier
            }
            onClick={sendOffer}
          >
            Send Offer
          </RideButton>

          <RideButton
            variant="outline"
            onClick={() => {
              updateBooking({
                offerPrice:
                  booking.systemPrice,
                agreedPrice:
                  booking.systemPrice,
                status: "searching",
              });

              navigate(
                `${RIDE_V2_BASE}/searching`,
              );
            }}
          >
            Keep System Price
          </RideButton>
        </>
      }
    >
      <SectionHeading
        title="Make an Offer"
        description="Offer a different amount. The driver can accept or counter once."
      />

      <div className="px-4 py-6 bg-white shadow-sm rounded-2xl">
        <p className="text-center text-xs text-[#817993]">
          Your offer
        </p>

        <div className="flex items-center justify-center gap-5 mt-4">
          <button
            type="button"
            aria-label="Decrease offer"
            onClick={() =>
              setAmount((previous) =>
                Math.max(
                  100,
                  previous - 100,
                ),
              )
            }
            className="
              flex h-10 w-10
              items-center justify-center
              rounded-full bg-[#F4F2F6]
              text-[#6E43A3]
            "
          >
            <Minus size={20} />
          </button>

          <span className="text-[32px] font-bold text-[#6E43A3]">
            {formatMoney(amount)}
          </span>

          <button
            type="button"
            aria-label="Increase offer"
            onClick={() =>
              setAmount(
                (previous) =>
                  previous + 100,
              )
            }
            className="
              flex h-10 w-10
              items-center justify-center
              rounded-full bg-[#F4F2F6]
              text-[#6E43A3]
            "
          >
            <Plus size={20} />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mt-5">
          {suggestions.map((price) => (
            <button
              key={price}
              type="button"
              onClick={() =>
                setAmount(price)
              }
              className={`
                rounded-full border
                px-4 py-2
                text-xs font-semibold
                ${
                  price === amount
                    ? "border-[#6E43A3] bg-[#6E43A3] text-white"
                    : "border-[#E8E4EB] bg-white"
                }
              `}
            >
              {formatMoney(price)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mt-5">
        <span className="text-xs text-[#817993]">
          System price
        </span>

        <span className="text-sm font-bold">
          {formatMoney(
            booking.systemPrice,
          )}
        </span>
      </div>
    </RideLayout>
  );
}