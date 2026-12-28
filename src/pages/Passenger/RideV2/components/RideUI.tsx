import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import {
  Check,
  Info,
  CarFront,
  BusFront,
  UserRound,
} from "lucide-react";

import type {
  VehicleCategory,
} from "../rideV2.types";

type ButtonVariant =
  | "primary"
  | "outline"
  | "danger"
  | "success";

interface RideButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function RideButton({
  children,
  variant = "primary",
  className = "",
  ...props
}: RideButtonProps) {
  const variants = {
    primary:
      "bg-[#6E43A3] text-white shadow-[0_6px_15px_rgba(110,67,163,0.22)]",

    outline:
      "border border-[#6E43A3] bg-white text-[#6E43A3]",

    danger:
      "bg-[#F05D3B] text-white shadow-[0_6px_15px_rgba(240,93,59,0.18)]",

    success:
      "bg-[#39BF70] text-white",
  };

  return (
    <button
      type="button"
      {...props}
      className={`
        flex min-h-[52px] w-full
        items-center justify-center
        rounded-[12px] px-4
        text-[15px] font-semibold
        transition-all active:scale-[0.98]
        disabled:cursor-not-allowed
        disabled:bg-[#B7AFBE]
        disabled:text-white
        disabled:shadow-none
        ${variants[variant]}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

export function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5">
      <h1 className="text-[20px] font-bold leading-tight text-[#29272C]">
        {title}
      </h1>

      {description && (
        <p className="mt-2 text-[13px] leading-5 text-[#99959D]">
          {description}
        </p>
      )}
    </div>
  );
}

export function RadioIndicator({
  selected,
}: {
  selected: boolean;
}) {
  return (
    <span
      className={`
        flex h-[21px] w-[21px]
        shrink-0 items-center
        justify-center rounded-full
        border transition-all
        ${
          selected
            ? "border-[#6E43A3] bg-[#6E43A3] text-white"
            : "border-[#D1CED5] bg-white"
        }
      `}
    >
      {selected && (
        <Check size={12} strokeWidth={3} />
      )}
    </span>
  );
}

export function SelectionCard({
  selected,
  disabled = false,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onClick}
      className={`
        flex w-full items-center
        gap-3 rounded-[14px]
        border p-3 text-left
        transition-all
        disabled:opacity-35
        ${
          selected
            ? "border-[#6E43A3] bg-[#F0E9FA]"
            : "border-transparent bg-white shadow-[0_3px_15px_rgba(0,0,0,0.035)]"
        }
      `}
    >
      {children}
    </button>
  );
}

export function InfoBanner({
  children,
  variant = "purple",
}: {
  children: ReactNode;
  variant?: "purple" | "warning" | "danger";
}) {
  const styles = {
    purple:
      "bg-[#F1E9FB] text-[#633A94]",
    warning:
      "bg-[#FFF3D6] text-[#A87919]",
    danger:
      "bg-[#FFF0EC] text-[#E45D3D]",
  };

  return (
    <div
      className={`
        flex items-start gap-2.5
        rounded-[10px] p-3
        text-[12px] leading-[18px]
        ${styles[variant]}
      `}
    >
      <Info
        size={16}
        className="mt-0.5 shrink-0"
      />

      <div>{children}</div>
    </div>
  );
}

export function VehicleIcon({
  category,
  size = 23,
}: {
  category: VehicleCategory;
  size?: number;
}) {
  return category === "bus" ? (
    <BusFront size={size} />
  ) : (
    <CarFront size={size} />
  );
}

export function VehicleSample({
  category,
  selected = false,
}: {
  category: VehicleCategory;
  selected?: boolean;
}) {
  return (
    <div
      className={`
        flex h-[65px] w-[83px]
        shrink-0 flex-col items-center
        justify-center rounded-[10px]
        bg-[#F5F5F5]
        ${
          selected
            ? "text-[#6E43A3]"
            : "text-[#AAA7AF]"
        }
      `}
    >
      <VehicleIcon category={category} />

      <span className="mt-1 text-[9px] text-[#A5A1A9]">
        Sample photo
      </span>
    </div>
  );
}

export function DriverAvatar({
  src,
  size = 44,
}: {
  src?: string;
  size?: number;
}) {
  return (
    <div
      style={{ width: size, height: size }}
      className="
        flex shrink-0 items-center
        justify-center overflow-hidden
        rounded-full border-2
        border-[#D9AE48] bg-[#F3EDF8]
        text-[#6E43A3]
      "
    >
      {src ? (
        <img
          src={src}
          alt="Driver"
          className="object-cover w-full h-full"
        />
      ) : (
        <UserRound size={size * 0.45} />
      )}
    </div>
  );
}