import { useRef } from "react";
import { Star, X } from "lucide-react";
import SlideToConfirm from "./SlideToConfirm";
import { naira } from "../lib/rideMap";

/** Teardrop map pin like the one in the design (yellow = pickup, purple = dropoff). */
function Pin({ color }: { color: string }) {
  return (
    <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden>
      <path
        d="M9 0C4.03 0 0 4.03 0 9c0 6.4 7.2 12.2 8.1 12.9a1.4 1.4 0 0 0 1.8 0C10.8 21.2 18 15.4 18 9c0-4.97-4.03-9-9-9Z"
        fill={color}
      />
      <circle cx="9" cy="9" r="3.2" fill="#fff" />
    </svg>
  );
}

/**
 * The "new ride request" card: fare, passenger, where to pick up and drop off,
 * and a drag-to-accept slider. Used on the driver home screen (live offer) and
 * on the ride screen before the ride is accepted.
 */
export default function RideRequestCard({
  fare,
  passengerName,
  passengerPhoto,
  passengerInitials = "P",
  rating,
  pickupLabel,
  pickupAddress,
  tripLabel,
  dropoffAddress,
  secondsLeft,
  unavailable = false,
  accepting = false,
  error,
  onAccept,
  onDecline,
  className = "",
}: {
  fare?: number;
  passengerName?: string;
  passengerPhoto?: string;
  passengerInitials?: string;
  rating?: number;
  /** e.g. "5 mins (1.2 km) away" */
  pickupLabel: string;
  pickupAddress?: string;
  /** e.g. "4 mins (1.4 km) trip" */
  tripLabel: string;
  dropoffAddress?: string;
  /** seconds left to accept; shows the countdown bar when given */
  secondsLeft?: number;
  /** the ride was cancelled / taken */
  unavailable?: boolean;
  accepting?: boolean;
  error?: string | null;
  onAccept: () => void | Promise<void>;
  onDecline: () => void;
  className?: string;
}) {
  // Largest countdown we have seen = 100% of the bar.
  const peak = useRef(secondsLeft ?? 0);
  if (secondsLeft !== undefined && secondsLeft > peak.current) peak.current = secondsLeft;
  const pct =
    secondsLeft !== undefined && peak.current > 0
      ? Math.max(0, Math.min(100, (secondsLeft / peak.current) * 100))
      : 0;
  const urgent = secondsLeft !== undefined && secondsLeft <= 5;

  return (
    <div
      className={`overflow-hidden rounded-[26px] bg-white shadow-[0_18px_50px_-10px_rgba(40,20,80,0.45)] ${className}`}
    >
      {secondsLeft !== undefined && (
        <div className="h-1.5 w-full bg-[#F3E8FF]" aria-hidden>
          <div
            className="h-full rounded-r-full transition-[width] duration-1000 ease-linear"
            style={{ width: `${pct}%`, background: urgent ? "#E53935" : "#6E43A3" }}
          />
        </div>
      )}

      <div className="px-5 pb-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[34px] font-extrabold leading-none tracking-tight text-[#0F172A]">
            {naira(fare)}
          </p>
          <div className="flex items-center gap-2">
            {secondsLeft !== undefined && (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                  urgent ? "bg-[#FDECEC] text-[#E53935]" : "bg-[#F3E8FF] text-[#6E43A3]"
                }`}
              >
                {secondsLeft}s
              </span>
            )}
            <button
              type="button"
              onClick={onDecline}
              aria-label="Decline ride request"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDEDED] text-[#4B5563] transition active:scale-95"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full bg-[#F2F2F4] py-1 pl-1 pr-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#9A9A9E] text-xs font-bold text-white">
            {passengerPhoto ? (
              <img src={passengerPhoto} alt="" className="h-full w-full object-cover" />
            ) : (
              passengerInitials
            )}
          </span>
          {rating !== undefined && (
            <span className="flex items-center gap-1 text-sm font-bold text-[#F5A800]">
              <Star size={17} className="fill-[#FFB800] text-[#FFB800]" />
              {rating.toFixed(1)}
            </span>
          )}
          {passengerName && passengerName !== "Passenger" && (
            <span className="max-w-[140px] truncate text-sm font-semibold text-[#374151]">
              {passengerName}
            </span>
          )}
        </div>
      </div>

      <div className="h-2 bg-[#F8F7FB]" aria-hidden />

      <div className="px-5 pb-4 pt-4">
        <div className="relative flex gap-3.5">
          {/* pins + dashed connector */}
          <div className="flex w-[18px] shrink-0 flex-col items-center pt-1" aria-hidden>
            <Pin color="#F5B83D" />
            <span className="my-1 w-0 flex-1 border-l-2 border-dashed border-[#B8B8C0]" />
            <Pin color="#4B1D8F" />
          </div>
          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <p className="text-[17px] font-semibold leading-tight text-[#111827]">
                {pickupLabel}
              </p>
              <p className="mt-0.5 truncate text-sm text-[#A3A3AB]">
                {pickupAddress || "Loading pickup…"}
              </p>
            </div>
            <div>
              <p className="text-[17px] font-semibold leading-tight text-[#111827]">
                {tripLabel}
              </p>
              <p className="mt-0.5 truncate text-sm text-[#A3A3AB]">
                {dropoffAddress || "Loading destination…"}
              </p>
            </div>
          </div>
        </div>

        {unavailable && (
          <p className="mt-3 rounded-xl bg-[#FDECEC] px-3 py-2 text-center text-xs font-semibold text-[#E53935]">
            This request is no longer available.
          </p>
        )}
        {error && !unavailable && (
          <p className="mt-3 rounded-xl bg-[#FDECEC] px-3 py-2 text-center text-xs font-semibold text-[#E53935]">
            {error}
          </p>
        )}

        <SlideToConfirm
          className="mt-4"
          label="Drag to Accept"
          busyLabel="Accepting…"
          busy={accepting}
          disabled={unavailable}
          onConfirm={onAccept}
        />
      </div>
    </div>
  );
}
