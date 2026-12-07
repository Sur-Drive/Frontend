import {
  CarFront,
  ChevronLeft,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  RideButton,
  DriverAvatar,
} from "./components/RideUI";

import {
  RIDE_V2_BASE,
} from "./rideV2.config";

import {
  useRideV2,
} from "./RideV2Context";

export default function VerifyRide() {
  const navigate = useNavigate();

  const {
    booking,
    updateBooking,
  } = useRideV2();

  const driver = booking.driver;

  if (!driver) {
    return (
      <div className="p-5">
        <RideButton
          onClick={() =>
            navigate(
              `${RIDE_V2_BASE}/confirm`,
            )
          }
        >
          Return to Booking
        </RideButton>
      </div>
    );
  }

  return (
    <div className="font-outfit min-h-[100dvh] bg-white">
      <main className="mx-auto flex min-h-[100dvh] max-w-[540px] flex-col px-5 pb-8 pt-5">
        <header className="relative flex items-center justify-center mb-7">
          <button
            type="button"
            aria-label="Back"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/driver-arrived`,
              )
            }
            className="absolute left-0 flex items-center justify-center rounded-full shadow-sm h-9 w-9"
          >
            <ChevronLeft size={20} />
          </button>

          <h1 className="text-xl font-bold">
            Verify Your Ride
          </h1>
        </header>

        <div className="flex items-center gap-3">
          <DriverAvatar
            src={driver.avatar}
            size={58}
          />

          <div>
            <h2 className="text-lg font-bold">
              {driver.name}
            </h2>

            <p className="mt-1 text-xs text-[#817993]">
              {driver.vehicle.color}{" "}
              {driver.vehicle.name} ·{" "}
              {driver.vehicle.plateNumber}
            </p>
          </div>
        </div>

        <div className="p-4 mt-6 bg-white shadow-sm rounded-2xl">
          <div className="flex h-[185px] items-center justify-center">
            {driver.vehicle.image ? (
              <img
                src={driver.vehicle.image}
                alt="Assigned vehicle from latest assessment"
                className="object-contain w-full h-full"
              />
            ) : (
              <CarFront
                size={100}
                className="text-[#B5AFBC]"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs">
            <span className="rounded bg-[#F0E9FA] px-2 py-1 text-[#6E43A3]">
              Grade {driver.vehicle.grade}
            </span>

            <span className="flex items-center gap-1 text-[#2EA95C]">
              <ShieldCheck size={15} />

              Vehicle checked on{" "}
              {driver.vehicle.checkedAt}
            </span>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-[11px] font-bold tracking-wide text-[#6E43A3]">
            SHARE THIS PIN TO START TRIP
          </p>

          <div className="flex justify-center gap-3 mt-3">
            {booking.verificationPin
              .split("")
              .map((digit, index) => (
                <span
                  key={index}
                  className="
                    flex h-[54px] w-[54px]
                    items-center justify-center
                    rounded-[13px]
                    bg-[#EDE7F4]
                    text-[25px] font-bold
                    text-[#6E43A3]
                  "
                >
                  {digit}
                </span>
              ))}
          </div>
        </div>

        <div className="mt-7">
          <h3 className="mb-3 text-sm font-semibold">
            Do the driver and vehicle match
            what you see?
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <RideButton
              variant="danger"
              onClick={() => {
                updateBooking({
                  vehicleMatched: false,
                });

                navigate(
                  `${RIDE_V2_BASE}/emergency`,
                );
              }}
            >
              No, they don't
            </RideButton>

            <RideButton
              variant="success"
              onClick={() =>
                updateBooking({
                  vehicleMatched: true,
                })
              }
            >
              Yes, they match
            </RideButton>
          </div>

          <div className="mt-3 flex items-start gap-2 text-xs text-[#E45D3D]">
            <AlertTriangle
              size={15}
              className="shrink-0"
            />

            Choosing “No” opens the SOS
            workflow. This preview does not
            send a real alert.
          </div>

          {booking.vehicleMatched ===
            true && (
            <p className="mt-3 text-xs font-medium text-green-600">
              Driver and vehicle match confirmed.
            </p>
          )}
        </div>

        <div className="pt-10 mt-auto">
          <RideButton
            disabled={
              booking.vehicleMatched !== true
            }
            onClick={() => {
              updateBooking({
                status: "in-trip",
              });

              navigate(
                `${RIDE_V2_BASE}/active-trip`,
                { replace: true },
              );
            }}
          >
            Confirm & Start Trip
          </RideButton>
        </div>
      </main>
    </div>
  );
}