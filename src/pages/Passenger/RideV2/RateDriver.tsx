import {
  ChevronLeft,
  Star,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  toast,
} from "sonner";

import {
  DriverAvatar,
  RideButton,
} from "./components/RideUI";

import {
  FEEDBACK_OPTIONS,
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function RateDriver() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
    resetBooking,
  } = useRideV2();

  const toggleFeedback = (
    feedback: string,
  ) => {
    const selected =
      booking.feedback.includes(feedback);

    if (selected) {
      updateBooking({
        feedback:
          booking.feedback.filter(
            (item) => item !== feedback,
          ),
      });

      return;
    }

    let nextFeedback = [
      ...booking.feedback,
    ];

    if (
      feedback ===
      "Car matched the photos"
    ) {
      nextFeedback =
        nextFeedback.filter(
          (item) =>
            item !==
            "Car didn't match photos",
        );
    }

    if (
      feedback ===
      "Car didn't match photos"
    ) {
      nextFeedback =
        nextFeedback.filter(
          (item) =>
            item !==
            "Car matched the photos",
        );
    }

    updateBooking({
      feedback: [
        ...nextFeedback,
        feedback,
      ],
    });
  };

  const submitRating = () => {
    if (booking.rating === 0) {
      toast.error(
        "Please select a rating.",
      );

      return;
    }

    toast.success(
      "Preview feedback completed. No rating was sent to the server.",
    );

    resetBooking();

    navigate(
      "/passenger/home",
      { replace: true },
    );
  };

  return (
    <div className="font-outfit min-h-[100dvh] bg-white">
      <main className="mx-auto flex min-h-[100dvh] max-w-[540px] flex-col px-5 pb-8 pt-5">
        <header className="relative flex items-center justify-center mb-7">
          <button
            type="button"
            aria-label="Back"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/completed`,
              )
            }
            className="absolute left-0 flex items-center justify-center rounded-full shadow-sm h-9 w-9"
          >
            <ChevronLeft size={20} />
          </button>

          <h1 className="text-xl font-bold">
            Rate Driver
          </h1>
        </header>

        <div className="flex flex-col items-center text-center">
          <DriverAvatar
            src={booking.driver?.avatar}
            size={100}
          />

          <h2 className="mt-4 text-[21px] font-bold">
            {booking.driver?.name ??
              "Your driver"}
          </h2>

          {booking.driver && (
            <p className="mt-1 text-xs text-[#817993]">
              {booking.driver.vehicle.name}
              {" · "}
              {booking.driver.vehicle.color}
              {" · "}
              {
                booking.driver.vehicle
                  .plateNumber
              }
            </p>
          )}

          <p className="mt-6 text-sm font-medium">
            How was your ride?
          </p>

          <div className="flex items-center gap-3 mt-3">
            {[1, 2, 3, 4, 5].map(
              (star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`Rate ${star} stars`}
                  aria-pressed={
                    booking.rating === star
                  }
                  onClick={() =>
                    updateBooking({
                      rating: star,
                    })
                  }
                  className="transition-transform active:scale-90"
                >
                  <Star
                    size={32}
                    strokeWidth={1.5}
                    fill={
                      booking.rating >= star
                        ? "#D6AC3D"
                        : "transparent"
                    }
                    className={
                      booking.rating >= star
                        ? "text-[#D6AC3D]"
                        : "text-[#9C96A5]"
                    }
                  />
                </button>
              ),
            )}
          </div>
        </div>

        <h3 className="mb-3 text-sm font-semibold text-center mt-7">
          What influenced your rating?
        </h3>

        <textarea
          value={booking.comment}
          onChange={(event) =>
            updateBooking({
              comment: event.target.value,
            })
          }
          maxLength={500}
          placeholder="Write your comment"
          className="
            min-h-[90px] w-full
            resize-none rounded-xl
            bg-[#F5F5F5] p-4
            text-sm outline-none
            placeholder:text-[#AAA5AE]
          "
        />

        <div className="flex items-center gap-3 my-6">
          <div className="h-px flex-1 bg-[#ECE9EF]" />

          <span className="text-xs font-medium">
            Or Select Feedbacks
          </span>

          <div className="h-px flex-1 bg-[#ECE9EF]" />
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {FEEDBACK_OPTIONS.map(
            (feedback) => {
              const selected =
                booking.feedback.includes(
                  feedback,
                );

              const negative =
                feedback ===
                  "Car didn't match photos" ||
                feedback ===
                  "Driver asked for extra fee" ||
                feedback ===
                  "AC not working" ||
                feedback ===
                  "Car not clean";

              return (
                <button
                  key={feedback}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    toggleFeedback(feedback)
                  }
                  className={`
                    rounded-full border
                    px-3 py-2.5
                    text-[12px] font-medium
                    transition-colors
                    ${
                      selected
                        ? negative
                          ? "border-[#F05D3B] bg-[#FFF0EC] text-[#E45D3D]"
                          : "border-[#6E43A3] bg-[#F0E9FA] text-[#6E43A3]"
                        : "border-transparent bg-[#FAFAFA] text-[#514C55]"
                    }
                  `}
                >
                  {feedback}
                </button>
              );
            },
          )}
        </div>

        <div className="pt-8 mt-auto">
          <RideButton
            disabled={booking.rating === 0}
            onClick={submitRating}
          >
            Submit
          </RideButton>
        </div>
      </main>
    </div>
  );
}