import { useEffect, useState, type ReactNode } from "react";
import { Clock, Info, Loader2, Minus, Plus, Star } from "lucide-react";
import { naira } from "../lib/rideMap";
import {
  COUNTER_STEP,
  clock,
  defaultCounter,
  type OfferView,
} from "../lib/offerView";

/** "request" = the offer, "counter" = pick a counter price, "sent" = waiting on the rider. */
export type RequestMode = "request" | "counter" | "sent";

const PURPLE = "#6E43A3";
const AMBER_BG = "#FFF1D6";
const AMBER_TX = "#B7791F";

/** Handle bar at the top of every sheet. */
function Grabber() {
  return <div className="mx-auto mb-5 h-1.5 w-[52px] rounded-full bg-[#C9CEDF]" aria-hidden />;
}

function Dot({ color }: { color: string }) {
  return <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: color }} aria-hidden />;
}

function PrimaryButton({
  children,
  onClick,
  disabled,
  busy,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className="flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-[18px] font-bold text-white shadow-[0_10px_20px_-8px_rgba(110,67,163,0.6)] transition active:scale-[0.99] disabled:opacity-60"
      style={{ background: PURPLE }}
    >
      {busy && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}

function OutlineButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-2xl border-2 bg-white py-3.5 text-[18px] font-bold transition active:scale-[0.99]"
      style={{ borderColor: PURPLE, color: PURPLE }}
    >
      {children}
    </button>
  );
}

/**
 * The driver's "New Ride Request" sheet and its counter-offer screens.
 *
 *  - negotiable : rider's offer vs system price -> Accept / Make Counter-offer / Decline
 *  - system     : trip price only               -> Accept / Decline
 *  - lower_grade: rider asked for a lower class -> warning, Accept / Decline
 *
 * The driver can counter once. After sending, the sheet waits for the rider
 * (who accepts or declines); the driver can withdraw while waiting.
 */
export default function RideRequestCard({
  view,
  passengerName,
  passengerPhoto,
  passengerInitials = "P",
  rating,
  etaLabel,
  pickupAddress,
  dropoffAddress,
  secondsLeft,
  unavailable = false,
  accepting = false,
  error,
  onAccept,
  onDecline,
  onCounter,
  onWithdrawCounter,
  onModeChange,
  className = "",
}: {
  view: OfferView;
  passengerName?: string;
  passengerPhoto?: string;
  passengerInitials?: string;
  rating?: number;
  /** e.g. "5 min away" */
  etaLabel?: string;
  pickupAddress?: string;
  dropoffAddress?: string;
  /** seconds left to respond; shows the 0:45 pill when given */
  secondsLeft?: number;
  /** the ride was cancelled / taken */
  unavailable?: boolean;
  accepting?: boolean;
  error?: string | null;
  /** Accept at the price shown on the button. */
  onAccept: () => void | Promise<void>;
  onDecline: () => void;
  /** Send the driver's one counter-offer. Throw to show an error and stay on the screen. */
  onCounter?: (amount: number) => void | Promise<void>;
  /** Driver took the counter-offer back. */
  onWithdrawCounter?: () => void | Promise<void>;
  /** Lets the page know which screen is showing (e.g. to keep the offer alive while waiting). */
  onModeChange?: (mode: RequestMode) => void;
  className?: string;
}) {
  const { kind, systemPrice, riderOffer } = view;
  const [mode, setModeState] = useState<RequestMode>("request");
  const [counterUsed, setCounterUsed] = useState(false);
  const [amount, setAmount] = useState(0);
  const [sending, setSending] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const setMode = (m: RequestMode) => {
    setModeState(m);
    onModeChange?.(m);
  };
  useEffect(() => () => onModeChange?.("request"), []); // eslint-disable-line react-hooks/exhaustive-deps

  const canCounter =
    kind === "negotiable" && !counterUsed && !!onCounter && riderOffer !== undefined && systemPrice !== undefined;
  const min = (riderOffer ?? 0) + COUNTER_STEP;
  const max = systemPrice ?? 0;

  const openCounter = () => {
    if (riderOffer === undefined || systemPrice === undefined) return;
    setAmount(defaultCounter(riderOffer, systemPrice));
    setLocalError(null);
    setMode("counter");
  };

  const sendCounter = async () => {
    if (!onCounter || sending) return;
    setSending(true);
    setLocalError(null);
    try {
      await onCounter(amount);
      setCounterUsed(true); // one counter only
      setMode("sent");
    } catch (e: any) {
      setLocalError(e?.message ?? "Couldn't send your counter-offer. Try again.");
    } finally {
      setSending(false);
    }
  };

  const withdraw = async () => {
    try {
      await onWithdrawCounter?.();
    } catch {
      /* the sheet goes back to the request either way */
    }
    setMode("request");
  };

  const shell = `rounded-[28px] bg-white px-5 pb-5 pt-3 shadow-[0_18px_50px_-10px_rgba(40,20,80,0.45)] ${className}`;
  const font = { fontFamily: "var(--font-outfit, 'Outfit', sans-serif)" };

  /* ---------------------------- Counter-offer sent ---------------------------- */
  if (mode === "sent") {
    return (
      <div className={shell} style={font}>
        <Grabber />
        <div className="flex flex-col items-center text-center">
          <span className="flex h-[92px] w-[92px] items-center justify-center rounded-full bg-[#EDE4F6]">
            <span className="flex h-[60px] w-[60px] items-center justify-center rounded-full" style={{ background: PURPLE }}>
              <Clock size={30} className="text-white" strokeWidth={2.2} />
            </span>
          </span>
          <p className="mt-4 text-[20px] font-bold text-[#262626]">Counter-offer sent</p>
          <p className="mt-1 text-[16px] text-[#ABABAB]">Waiting for the rider to accept or decline.</p>
        </div>

        <div className="mt-5 space-y-3 rounded-[20px] bg-white px-4 py-4 shadow-[0_4px_24px_rgba(40,20,80,0.07)]">
          <div className="flex items-center justify-between">
            <span className="text-[17px] text-[#6F7FA3]">Rider's offer</span>
            <span className="text-[17px] font-bold text-[#ABABAB] line-through decoration-[#ABABAB]/60">{naira(riderOffer)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[17px] text-[#6F7FA3]">Your counter-offer</span>
            <span className="text-[17px] font-bold" style={{ color: PURPLE }}>{naira(amount)}</span>
          </div>
        </div>

        <div className="mt-5">
          <OutlineButton onClick={withdraw}>Withdraw Counter-offer</OutlineButton>
        </div>
      </div>
    );
  }

  /* --------------------------- Send a counter-offer --------------------------- */
  if (mode === "counter") {
    return (
      <div className={shell} style={font}>
        <Grabber />
        <h2 className="text-[22px] font-bold text-[#262626]">Send a Counter-offer</h2>
        <p className="mt-1 text-[16px] leading-snug text-[#ABABAB]">
          You can counter once. The rider then accepts or declines.
        </p>

        <div className="mt-4 rounded-[20px] bg-white px-4 py-4 text-center shadow-[0_4px_24px_rgba(40,20,80,0.07)]">
          <p className="text-[15px] text-[#6F7FA3]">Your counter-offer</p>
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Lower counter-offer"
              disabled={amount - COUNTER_STEP < min}
              onClick={() => setAmount((a) => Math.max(min, a - COUNTER_STEP))}
              className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F1F1F1] text-[#6F7FA3] transition active:scale-95 disabled:opacity-40"
            >
              <Minus size={22} style={{ color: PURPLE }} />
            </button>
            <span className="text-[44px] font-extrabold leading-none tracking-tight" style={{ color: PURPLE }}>
              {naira(amount)}
            </span>
            <button
              type="button"
              aria-label="Raise counter-offer"
              disabled={amount + COUNTER_STEP > max}
              onClick={() => setAmount((a) => Math.min(max, a + COUNTER_STEP))}
              className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F1F1F1] transition active:scale-95 disabled:opacity-40"
            >
              <Plus size={22} style={{ color: PURPLE }} />
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-3 rounded-[20px] bg-white px-4 py-4 shadow-[0_4px_24px_rgba(40,20,80,0.07)]">
          <div className="flex items-center justify-between">
            <span className="text-[17px] text-[#6F7FA3]">Rider's offer</span>
            <span className="text-[17px] font-bold text-[#262626]">{naira(riderOffer)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[17px] text-[#6F7FA3]">System price</span>
            <span className="text-[17px] font-bold text-[#262626]">{naira(systemPrice)}</span>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-3 rounded-2xl px-4 py-3.5" style={{ background: AMBER_BG, color: AMBER_TX }}>
          <Info size={20} className="mt-0.5 shrink-0" />
          <p className="text-[16px] leading-snug">
            If the rider declines, the request moves to the next driver at the system price.
          </p>
        </div>

        {localError && (
          <p className="mt-3 rounded-xl bg-[#FDECEC] px-3 py-2 text-center text-xs font-semibold text-[#E53935]">
            {localError}
          </p>
        )}

        <div className="mt-4 space-y-3">
          <PrimaryButton onClick={sendCounter} busy={sending}>
            {sending ? "Sending…" : "Send Counter-offer"}
          </PrimaryButton>
          <OutlineButton onClick={() => setMode("request")}>Back</OutlineButton>
        </div>
      </div>
    );
  }

  /* ------------------------------ New ride request ----------------------------- */
  const acceptPrice = kind === "negotiable" ? riderOffer : systemPrice;
  const priceLabel =
    kind === "lower_grade"
      ? `Trip price (${view.requestedClass ?? "Economy"} rate)`
      : "Trip price (system price)";

  return (
    <div className={shell} style={font}>
      <Grabber />

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[22px] font-bold text-[#262626]">New Ride Request</h2>
        {secondsLeft !== undefined && (
          <span
            className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[16px] font-bold tabular-nums"
            style={{ background: AMBER_BG, color: AMBER_TX }}
            aria-label={`${secondsLeft} seconds left`}
          >
            <Clock size={17} strokeWidth={2.4} />
            {clock(secondsLeft)}
          </span>
        )}
      </div>

      <div className="mt-4 rounded-[22px] bg-white px-4 pb-4 pt-4 shadow-[0_4px_28px_rgba(40,20,80,0.08)]">
        <div className="flex items-center gap-3.5">
          <span className="flex h-[58px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#9A9A9E] text-base font-bold text-white">
            {passengerPhoto ? (
              <img src={passengerPhoto} alt="" className="h-full w-full object-cover" />
            ) : (
              passengerInitials
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[20px] font-semibold leading-tight text-[#262626]">
              {passengerName ?? "Passenger"}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[15px] text-[#6F7FA3]">
              {rating !== undefined && (
                <>
                  <Star size={14} className="fill-[#FFB800] text-[#FFB800]" />
                  {rating.toFixed(1)} rating
                </>
              )}
              {rating !== undefined && etaLabel && <span aria-hidden>·</span>}
              {etaLabel}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3.5">
            <Dot color="#F5C242" />
            <p className="truncate text-[18px] text-[#262626]">{pickupAddress || "Loading pickup…"}</p>
          </div>
          <div className="flex items-center gap-3.5">
            <Dot color={PURPLE} />
            <p className="truncate text-[18px] text-[#262626]">{dropoffAddress || "Loading destination…"}</p>
          </div>
        </div>

        {view.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {view.tags.map((t) => (
              <span
                key={t.label}
                className="rounded-xl px-3 py-1.5 text-[15px] font-semibold"
                style={
                  t.tone === "amber"
                    ? { background: AMBER_BG, color: AMBER_TX }
                    : { background: "#F1E9FB", color: PURPLE }
                }
              >
                {t.label}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 rounded-[18px] bg-[#F1E8FB] px-4 py-3.5">
          {kind === "negotiable" ? (
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[15px] text-[#7384A8]">System price</p>
                <p className="mt-0.5 text-[22px] font-bold text-[#262626]">{naira(systemPrice)}</p>
              </div>
              <div className="text-right">
                <p className="text-[15px] text-[#7384A8]">Rider's offer</p>
                <p className="mt-0.5 text-[28px] font-extrabold leading-tight" style={{ color: PURPLE }}>
                  {naira(riderOffer)}
                </p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[15px] text-[#7384A8]">{priceLabel}</p>
              <p className="mt-0.5 text-[30px] font-extrabold leading-tight" style={{ color: PURPLE }}>
                {naira(systemPrice)}
              </p>
            </>
          )}
        </div>
      </div>

      {kind === "lower_grade" && (
        <div className="mt-3 flex items-start gap-3 rounded-2xl px-4 py-3.5" style={{ background: AMBER_BG, color: AMBER_TX }}>
          <Info size={20} className="mt-0.5 shrink-0" />
          <p className="text-[16px] leading-snug">
            This is an {view.requestedClass ?? "Economy"} request. Your vehicle is{" "}
            {view.vehicleLabel ?? "a higher class"}. You are paid the{" "}
            {view.requestedClass ?? "Economy"} rate. Accept only if you are happy with it.
          </p>
        </div>
      )}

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

      <div className="mt-4 space-y-3">
        <PrimaryButton onClick={() => onAccept()} busy={accepting} disabled={unavailable}>
          {accepting
            ? "Accepting…"
            : kind === "negotiable"
              ? `Accept ${naira(acceptPrice)}`
              : `Accept at ${naira(acceptPrice)}`}
        </PrimaryButton>
        {canCounter && <OutlineButton onClick={openCounter}>Make Counter-offer</OutlineButton>}
      </div>

      <button
        type="button"
        onClick={onDecline}
        className="mx-auto mt-4 block px-6 py-1 text-[18px] font-bold transition active:scale-95"
        style={{ color: "#FF5A5F" }}
      >
        Decline
      </button>
    </div>
  );
}
