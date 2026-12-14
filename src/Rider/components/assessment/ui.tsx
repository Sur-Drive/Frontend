import type { ReactNode } from "react";
import { Camera, Check, ChevronLeft, ChevronRight } from "lucide-react";

/** Shared building blocks for the vehicle-assessment screens. */

export function FlowScreen({
  title,
  subtitle,
  progress,
  onBack,
  footer,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  /** 0–100. Omit to show only the back button (no bar). */
  progress?: number;
  onBack: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#F7F7F7] font-outfit">
      <div className="min-h-0 flex-1 overflow-y-auto px-[clamp(16px,5vw,24px)] pb-6 pt-[clamp(14px,3dvh,24px)]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white shadow-md"
          >
            <ChevronLeft size={22} className="text-[#1F2937]" />
          </button>
          {progress !== undefined && (
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E6E3EE]">
              <div
                className="h-full rounded-full bg-[#6E43A3] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          )}
        </div>

        <h1 className="mt-[clamp(18px,4dvh,32px)] text-[clamp(24px,7vw,30px)] font-bold leading-tight text-[#2B2B2B]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-[clamp(13px,3.7vw,16px)] leading-snug text-[#B3B3B3]">
            {subtitle}
          </p>
        )}

        <div className="mt-[clamp(14px,3dvh,24px)]">{children}</div>
      </div>

      {footer && (
        <div className="shrink-0 px-[clamp(16px,5vw,24px)] pb-[clamp(16px,3.5dvh,28px)] pt-2">
          {footer}
        </div>
      )}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  loading,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={`h-14 w-full rounded-2xl text-[clamp(16px,4.6vw,19px)] font-semibold text-white transition active:scale-[0.99] ${
        disabled
          ? "bg-[#B9AFC4]"
          : "bg-[#6E43A3] shadow-lg shadow-[#6E43A3]/30"
      }`}
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}

export function OutlineButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-14 w-full rounded-2xl border-2 border-[#6E43A3] bg-white text-[clamp(16px,4.6vw,19px)] font-semibold text-[#6E43A3] transition active:scale-[0.99]"
    >
      {children}
    </button>
  );
}

const NOTE_TONES = {
  info: "bg-[#F1E8FA] text-[#4A1A7F]",
  warn: "bg-[#FEF1DC] text-[#B4700F]",
  danger: "bg-[#FCE4E4] text-[#C2411F]",
} as const;

export function Note({
  tone = "info",
  icon,
  children,
}: {
  tone?: keyof typeof NOTE_TONES;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl px-4 py-3.5 text-[clamp(13px,3.6vw,15px)] font-medium leading-snug ${NOTE_TONES[tone]}`}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <span>{children}</span>
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  inputMode,
  maxLength,
  readOnly,
  trailing,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  inputMode?: "text" | "numeric";
  maxLength?: number;
  readOnly?: boolean;
  trailing?: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[clamp(12px,3.4vw,14px)] font-medium text-[#6E7BA3]">
        {label}
      </span>
      <div className="relative mt-1.5">
        <input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          inputMode={inputMode}
          maxLength={maxLength}
          readOnly={readOnly}
          className="h-[52px] w-full rounded-2xl border border-[#E6E8F0] bg-white px-4 text-[clamp(14px,4vw,17px)] text-[#2B2B2B] outline-none placeholder:text-[#B3B8C8] focus:border-[#6E43A3]"
        />
        {trailing && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            {trailing}
          </span>
        )}
      </div>
    </label>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-[clamp(12px,3.4vw,14px)] font-medium text-[#6E7BA3]">
        {label}
      </span>
      <div className="relative mt-1.5">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[52px] w-full appearance-none rounded-2xl border border-[#E6E8F0] bg-white px-4 pr-10 text-[clamp(14px,4vw,17px)] text-[#2B2B2B] outline-none focus:border-[#6E43A3]"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronRight
          size={18}
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-[#6E7BA3]"
        />
      </div>
    </label>
  );
}

export function Chip({
  tone,
  children,
}: {
  tone: "green" | "amber" | "red" | "purple";
  children: ReactNode;
}) {
  const c = {
    green: "bg-[#DCF5E4] text-[#1E9E56]",
    amber: "bg-[#FDF1DC] text-[#B4700F]",
    red: "bg-[#FCE4E4] text-[#E8542F]",
    purple: "bg-[#F1E8FA] text-[#6E43A3]",
  }[tone];
  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1 text-[clamp(11px,3.1vw,13px)] font-semibold ${c}`}
    >
      {children}
    </span>
  );
}

/** Big dashed "tap to open the camera" tile; turns green once captured. */
export function CaptureTile({
  title,
  hint,
  captured,
  capturedLabel,
  onClick,
  icon,
  tall,
}: {
  title: string;
  hint?: string;
  captured?: boolean;
  capturedLabel?: string;
  onClick: () => void;
  icon?: ReactNode;
  tall?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full flex-col items-center justify-center rounded-3xl px-4 text-center ${
        tall ? "py-12" : "py-5"
      } ${
        captured
          ? "border-2 border-[#3DC46B] bg-white"
          : "border-2 border-dashed border-[#CFCBE0] bg-white"
      }`}
    >
      <span
        className={`mb-2 flex h-11 w-11 items-center justify-center rounded-full ${
          captured ? "bg-[#DCF5E4] text-[#1E9E56]" : "bg-[#F1E8FA] text-[#6E43A3]"
        }`}
      >
        {captured ? <Check size={22} /> : (icon ?? <Camera size={22} />)}
      </span>
      <span className="text-[clamp(15px,4.2vw,18px)] font-semibold text-[#2B2B2B]">
        {title}
      </span>
      {captured && capturedLabel ? (
        <span className="mt-1 text-[clamp(12px,3.4vw,14px)] font-medium text-[#1E9E56]">
          {capturedLabel}
        </span>
      ) : (
        hint && (
          <span className="mt-1 text-[clamp(12px,3.4vw,14px)] text-[#6E7BA3]">
            {hint}
          </span>
        )
      )}
    </button>
  );
}

/** Progress card + shot chips used by the exterior / interior screens. */
export function ShotChips({
  title,
  done,
  total,
  shots,
  isDone,
  onPick,
}: {
  title: string;
  done: number;
  total: number;
  shots: { key: string; label: string }[];
  isDone: (key: string) => boolean;
  onPick: (key: string) => void;
}) {
  return (
    <>
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[clamp(15px,4.2vw,18px)] font-bold text-[#2B2B2B]">
            {title}
          </span>
          <span className="text-[clamp(14px,4vw,17px)] font-semibold text-[#6E43A3]">
            {done} of {total}
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E6E3EE]">
          <div
            className="h-full rounded-full bg-[#6E43A3] transition-all"
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {shots.map((s) => {
          const ok = isDone(s.key);
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onPick(s.key)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-[clamp(13px,3.7vw,16px)] font-medium ${
                ok
                  ? "border-[#3DC46B] bg-[#DCF5E4] text-[#1E9E56]"
                  : "border-[#E6E8F0] bg-white text-[#2B2B2B]"
              }`}
            >
              {ok ? (
                <Check size={16} />
              ) : (
                <Camera size={16} className="text-[#6E7BA3]" />
              )}
              {s.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
