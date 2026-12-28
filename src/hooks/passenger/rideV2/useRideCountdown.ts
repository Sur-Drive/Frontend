import {
  useEffect,
  useState,
} from "react";

export function useRideCountdown(
  expiresAt?: string | null,
) {
  const [now, setNow] = useState(
    Date.now,
  );

  useEffect(() => {
    if (!expiresAt) return;

    setNow(Date.now());

    const timer = window.setInterval(
      () => {
        setNow(Date.now());
      },
      1000,
    );

    return () =>
      window.clearInterval(timer);
  }, [expiresAt]);

  if (!expiresAt) return null;

  const deadline = Date.parse(expiresAt);

  if (!Number.isFinite(deadline)) {
    return null;
  }

  return Math.max(
    0,
    Math.ceil(
      (deadline - now) / 1000,
    ),
  );
}