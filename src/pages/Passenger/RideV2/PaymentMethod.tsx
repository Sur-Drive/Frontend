import {
  ChevronLeft,
  CreditCard,
  Wallet,
  Plus,
} from "lucide-react";

import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  toast,
} from "sonner";

import {
  RideButton,
  RadioIndicator,
  SelectionCard,
  InfoBanner,
} from "./components/RideUI";

import {
  useRideV2,
} from "./RideV2Context";

import {
  RIDE_V2_BASE,
} from "./rideV2.config";

import type {
  PaymentMethod as PaymentMethodType,
} from "./rideV2.types";

export default function PaymentMethod() {
  const navigate = useNavigate();

  const {
    booking,
    selectPaymentMethod,
  } = useRideV2();

  const [selected, setSelected] =
    useState<PaymentMethodType>(
      booking.paymentMethod,
    );

  return (
    <div className="font-outfit min-h-[100dvh] bg-white">
      <main className="mx-auto flex min-h-[100dvh] max-w-[540px] flex-col px-5 pb-8 pt-5">
        <header className="relative flex items-center justify-center mb-7">
          <button
            type="button"
            aria-label="Back"
            onClick={() =>
              navigate(
                `${RIDE_V2_BASE}/confirm`,
              )
            }
            className="absolute left-0 flex items-center justify-center rounded-full shadow-sm h-9 w-9"
          >
            <ChevronLeft size={20} />
          </button>

          <h1 className="text-xl font-bold">
            Payment Method
          </h1>
        </header>

        <div className="space-y-3">
          <SelectionCard
            selected={selected === "wallet"}
            onClick={() =>
              setSelected("wallet")
            }
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#6E43A3]">
              <Wallet size={22} />
            </span>

            <div className="flex-1">
              <p className="text-sm font-semibold">
                SurDrive Wallet
              </p>

              <p className="mt-1 text-xs text-[#817993]">
                Preview balance: ₦12,450
              </p>
            </div>

            <RadioIndicator
              selected={
                selected === "wallet"
              }
            />
          </SelectionCard>

          <SelectionCard
            selected={selected === "card"}
            onClick={() =>
              setSelected("card")
            }
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F5F9] text-[#6E43A3]">
              <CreditCard size={22} />
            </span>

            <div className="flex-1">
              <p className="text-sm font-semibold">
                MasterCard •••• 4412
              </p>

              <p className="mt-1 text-xs text-[#817993]">
                Preview card · Expires 08/28
              </p>
            </div>

            <RadioIndicator
              selected={selected === "card"}
            />
          </SelectionCard>

          <button
            type="button"
            onClick={() =>
              toast.info(
                "Connect the existing AddCard flow here.",
              )
            }
            className="
              flex h-[52px] w-full
              items-center justify-center
              gap-2 rounded-xl border
              border-dashed border-[#CFC6DC]
              text-sm font-semibold
              text-[#6E43A3]
            "
          >
            <Plus size={18} />
            Add new card
          </button>
        </div>

        <div className="mt-5">
          <InfoBanner variant="warning">
            Cash payments are no longer
            available. All rides are paid
            in the app.
          </InfoBanner>
        </div>

        <div className="pt-8 mt-auto">
          <RideButton
            onClick={() => {
              selectPaymentMethod(selected);

              navigate(
                `${RIDE_V2_BASE}/confirm`,
              );
            }}
          >
            Save
          </RideButton>
        </div>
      </main>
    </div>
  );
}