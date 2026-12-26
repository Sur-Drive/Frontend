import {
  Clock3,
  Navigation,
  Radio,
  LoaderCircle,
} from "lucide-react";

interface JourneyStatusProps {
  status:
    | "waiting"
    | "live"
    | "stale"
    | "conflict";

  eta?: string;

  distance?: string;

  error?: string | null;

  inTrip?: boolean;
}

export default function JourneyStatus({
  status,
  eta,
  distance,
  error,
  inTrip = false,
}: JourneyStatusProps) {
  const messages = {
    waiting:
      "Waiting for driver location",

    live:
      "Live location connected",

    stale:
      "Driver location has not updated recently",

    conflict:
      "Checking driver location accuracy",
  };

  const live = status === "live";

  return (
    <div className="p-4 mt-4 bg-white border border-[#F0EDF3] rounded-2xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {status === "waiting" ? (
            <LoaderCircle
              size={16}
              className="animate-spin text-[#7442AD]"
            />
          ) : (
            <Radio
              size={16}
              className={
                live
                  ? "text-[#299A59]"
                  : "text-[#C28B31]"
              }
            />
          )}

          <span className="text-xs font-medium text-[#817993]">
            {messages[status]}
          </span>
        </div>

        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            live
              ? "bg-[#299A59]"
              : "bg-[#D5A34A]"
          }`}
        />
      </div>

      {(eta || distance) && (
        <div className="grid grid-cols-2 gap-3 mt-4">
          {eta && (
            <div className="p-3 bg-[#F7F4FA] rounded-xl">
              <Clock3
                size={18}
                className="mb-2 text-[#7442AD]"
              />

              <p className="text-lg font-bold">
                {eta}
              </p>

              <p className="text-[11px] text-[#817993]">
                {inTrip
                  ? "Estimated arrival"
                  : "Pickup ETA"}
              </p>
            </div>
          )}

          {distance && (
            <div className="p-3 bg-[#F7F4FA] rounded-xl">
              <Navigation
                size={18}
                className="mb-2 text-[#7442AD]"
              />

              <p className="text-lg font-bold">
                {distance}
              </p>

              <p className="text-[11px] text-[#817993]">
                Distance remaining
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="mt-3 text-xs leading-5 text-[#A36B29]">
          Live route information is temporarily
          unavailable. Checking for updates.
        </p>
      )}
    </div>
  );
}