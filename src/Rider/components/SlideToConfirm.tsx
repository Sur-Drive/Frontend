import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { ChevronsRight, Loader2 } from "lucide-react";

type Tone = "purple" | "green" | "red" | "gray";

const TONES: Record<Tone, { track: string; fill: string; handleIcon: string }> = {
  purple: { track: "#6E43A3", fill: "#52307F", handleIcon: "#6E43A3" },
  green: { track: "#12B76A", fill: "#0B8A50", handleIcon: "#12B76A" },
  red: { track: "#E53935", fill: "#B71C1C", handleIcon: "#E53935" },
  gray: { track: "#9AA5B8", fill: "#6B7689", handleIcon: "#6B7689" },
};

const PAD = 4; // gap between the track edge and the handle
const COMMIT_AT = 0.85; // how far (0-1) the handle must travel to confirm

/**
 * A real "drag to confirm" slider.
 *
 *  - Drag the white handle to the right; release past ~85% to confirm,
 *    release earlier and it springs back.
 *  - Tapping the track (or the handle) does NOT confirm. It only nudges the
 *    handle to show the driver that it has to be dragged.
 *  - Keyboard: focus the handle, press Enter / Space / → to confirm.
 *  - `busy` keeps the handle parked at the end with a spinner (e.g. while the
 *    API call is running) and springs it back if the call fails.
 */
export default function SlideToConfirm({
  label,
  busyLabel,
  onConfirm,
  disabled = false,
  busy = false,
  tone = "purple",
  size = "md",
  className = "",
}: {
  label: string;
  busyLabel?: string;
  onConfirm: () => void | Promise<void>;
  disabled?: boolean;
  busy?: boolean;
  tone?: Tone;
  size?: "sm" | "md";
  className?: string;
}) {
  const colors = TONES[tone];
  const height = size === "sm" ? 44 : 58;
  const handleW = size === "sm" ? 44 : 60;
  const handleH = height - PAD * 2;

  const trackRef = useRef<HTMLDivElement>(null);
  const [maxX, setMaxX] = useState(0);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [committed, setCommitted] = useState(false);
  const [nudge, setNudge] = useState(false);

  const drag = useRef<{ startX: number; startPos: number; id: number } | null>(null);
  const didDrag = useRef(false); // a real drag happened, so ignore the click that follows it
  const xRef = useRef(0);
  xRef.current = x;

  // Track width -> how far the handle can travel.
  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => setMaxX(Math.max(0, el.clientWidth - handleW - PAD * 2));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [handleW]);

  const locked = disabled || busy || committed;

  const commit = useCallback(async () => {
    setX(maxX);
    setCommitted(true);
    try {
      await onConfirm();
    } catch {
      /* the caller shows its own error; we just spring back below */
    }
  }, [maxX, onConfirm]);

  // After confirming, spring back unless the parent is still busy (API call).
  // If the screen changes, this component simply unmounts.
  const wasBusy = useRef(false);
  useEffect(() => {
    if (busy) wasBusy.current = true;
    if (!committed || busy) return;
    const t = window.setTimeout(
      () => {
        setCommitted(false);
        setX(0);
      },
      wasBusy.current ? 200 : 700,
    );
    wasBusy.current = false;
    return () => window.clearTimeout(t);
  }, [committed, busy]);

  // Keep the handle at the far end while busy, even if the drag never happened
  // (e.g. busy was set from outside).
  const shownX = busy ? maxX : x;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (locked) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startPos: xRef.current, id: e.pointerId };
    didDrag.current = false;
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (Math.abs(e.clientX - d.startX) > 6) didDrag.current = true;
    setX(Math.min(maxX, Math.max(0, d.startPos + (e.clientX - d.startX))));
  };
  const finish = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (maxX > 0 && xRef.current >= maxX * COMMIT_AT) void commit();
    else setX(0);
  };
  const onCancel = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    setX(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (locked) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault();
      void commit();
    }
  };

  // A tap on the track only teaches the gesture.
  const hint = () => {
    if (locked || dragging || didDrag.current) return;
    setNudge(true);
    window.setTimeout(() => setNudge(false), 700);
  };

  const progress = maxX > 0 ? shownX / maxX : 0;
  const text = busy ? (busyLabel ?? label) : label;

  return (
    <div
      ref={trackRef}
      onClick={hint}
      role="group"
      aria-label={label}
      className={`relative w-full select-none overflow-hidden ${className}`}
      style={{
        height,
        borderRadius: height / 2.6,
        background: colors.track,
        opacity: disabled && !busy ? 0.45 : 1,
        touchAction: "none",
        boxShadow: "0 6px 16px -6px rgba(0,0,0,0.28)",
      }}
    >
      {/* darker trail behind the handle */}
      <div
        aria-hidden
        className="absolute inset-y-0 left-0"
        style={{
          width: shownX + handleW + PAD * 2,
          background: colors.fill,
          borderRadius: "inherit",
          opacity: shownX > 2 ? 1 : 0, // no dark outline around the idle handle
          transition: dragging
            ? "none"
            : "width 0.28s cubic-bezier(.2,.9,.3,1), opacity 0.2s",
        }}
      />

      {/* label (shimmers while waiting to be dragged) */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-bold text-white"
        style={{
          paddingLeft: handleW + PAD * 2,
          paddingRight: handleW * 0.7,
          fontSize: size === "sm" ? 14 : 17,
          opacity: busy ? 1 : Math.max(0, 1 - progress * 1.4),
        }}
      >
        <span
          className={locked ? "" : "sd-shimmer-text"}
          style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {text}
        </span>
      </div>

      {/* faint arrow at the far end = where to drag to */}
      <ChevronsRight
        aria-hidden
        size={size === "sm" ? 16 : 20}
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-white/45"
        style={{ right: 14, opacity: busy ? 0 : 1 - progress }}
      />

      {/* the handle */}
      <div
        role="slider"
        tabIndex={locked ? -1 : 0}
        aria-label={`${label}. Drag to the right to confirm.`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-disabled={locked}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={onCancel}
        onClick={(e) => {
          e.stopPropagation();
          hint();
        }}
        onKeyDown={onKeyDown}
        className={`absolute flex items-center justify-center bg-white outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
          nudge && !dragging && !locked ? "sd-handle-nudge" : ""
        }`}
        style={{
          left: PAD,
          top: PAD,
          width: handleW,
          height: handleH,
          borderRadius: handleH / 2.6,
          transform: `translateX(${shownX}px)`,
          transition: dragging ? "none" : "transform 0.28s cubic-bezier(.2,.9,.3,1)",
          cursor: locked ? "default" : dragging ? "grabbing" : "grab",
          touchAction: "none",
          boxShadow: "0 3px 10px rgba(0,0,0,0.25)",
          color: colors.handleIcon,
        }}
      >
        {busy ? (
          <Loader2 size={size === "sm" ? 18 : 24} className="animate-spin" />
        ) : (
          <ChevronsRight
            size={size === "sm" ? 18 : 24}
            strokeWidth={2.6}
            className={locked || dragging ? "" : "sd-chevron-hint"}
          />
        )}
      </div>
    </div>
  );
}
