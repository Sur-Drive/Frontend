import {
  type ReactNode,
} from "react";

import {
  motion,
} from "framer-motion";
import {
  CarFront,
  ShieldCheck,
  Star,
} from "lucide-react";

import {
  DriverAvatar,
} from "./RideUI";

import type {
  RideDriver,
} from "../rideV2.types";

export function WaitingState({
  icon,
  title,
  description,
  children,
  danger = false,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
  danger?: boolean;
}) {
  return (
    <div className="py-3 text-center">
      <div className="relative flex items-center justify-center w-24 h-24 mx-auto">
        <motion.div
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.7, 0.3, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          className={`
            absolute inset-0 rounded-full
            ${
              danger
                ? "bg-[#FCE5DE]"
                : "bg-[#EDE5F5]"
            }
          `}
        />

        <div
          className={`
            relative flex h-[66px] w-[66px]
            items-center justify-center
            rounded-full text-white
            ${
              danger
                ? "bg-[#F05D3B]"
                : "bg-[#6E43A3]"
            }
          `}
        >
          {icon}
        </div>
      </div>

      <h1 className="mt-5 text-[19px] font-bold">
        {title}
      </h1>

      <p className="mx-auto mt-3 max-w-[310px] text-[13px] leading-5 text-[#99959D]">
        {description}
      </p>

      {children && (
        <div className="mt-5 text-left">
          {children}
        </div>
      )}
    </div>
  );
}

export function PriceRow({
  label,
  value,
  highlighted = false,
}: {
  label: string;
  value: string;
  highlighted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-[13px] text-[#817993]">
        {label}
      </span>

      <span
        className={`
          text-[15px] font-bold
          ${
            highlighted
              ? "text-[#6E43A3]"
              : "text-[#29272C]"
          }
        `}
      >
        {value}
      </span>
    </div>
  );
}

export function DriverDetailsCard({
  driver,
  tier,
}: {
  driver: RideDriver;
  tier?: string;
}) {
  return (
    <div className="p-4 bg-white shadow-sm rounded-2xl">
      <div className="flex items-center gap-3">
        <DriverAvatar
          src={driver.avatar}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold truncate">
              {driver.name}
            </h3>

            <span className="flex items-center gap-1 rounded bg-[#FFF8E8] px-1.5 py-1 text-[10px] text-[#C9A444]">
              <Star
                size={11}
                fill="currentColor"
              />

              {driver.rating}
            </span>
          </div>

          <p className="mt-1 text-xs text-[#817993]">
            {driver.completedRides} completed rides
          </p>
        </div>
      </div>

      <div className="my-4 border-t border-[#F0EDF2]" />

      <div className="flex items-center gap-3">
        <div className="flex h-[72px] w-[100px] shrink-0 items-center justify-center rounded-xl bg-[#F7F7F8]">
          {driver.vehicle.image ? (
            <img
              src={driver.vehicle.image}
              alt={driver.vehicle.name}
              className="object-contain w-full h-full"
            />
          ) : (
            <CarFront
              size={42}
              className="text-[#A5A0AC]"
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">
            {driver.vehicle.name} ·{" "}
            {driver.vehicle.color}
          </p>

          <p className="mt-1 text-xs text-[#817993]">
            {driver.vehicle.plateNumber}
          </p>

          <div className="mt-2 flex items-center gap-2 text-[11px]">
            <span className="rounded bg-[#F0E9FA] px-2 py-1 text-[#6E43A3]">
              Grade {driver.vehicle.grade}
            </span>

            <span className="text-[#817993]">
              {tier}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[11px] font-medium text-[#2EA95C]">
        <ShieldCheck size={17} />

        Vehicle checked on{" "}
        {driver.vehicle.checkedAt}
      </div>
    </div>
  );
}