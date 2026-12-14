import { LocateFixed } from "lucide-react";

/** Round "bring me back to my car" button that sits on the map. */
export default function RecenterButton({
  onClick,
  className = "",
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Centre the map on my location"
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#6E43A3] shadow-lg ring-1 ring-black/5 transition active:scale-95 ${className}`}
    >
      <LocateFixed size={20} />
    </button>
  );
}
