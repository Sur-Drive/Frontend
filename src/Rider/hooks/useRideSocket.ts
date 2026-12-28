// import { useEffect, useRef, useState } from "react";
// import { acquireRideSocket, releaseRideSocket } from "../lib/rideSocket";

// /** Payload of the `ride.offer_sent` event (docs/events.html #1). */
// export interface RideOffer {
//   rideId: string;
//   driverId: string;
//   attemptId: string;
//   distanceKm: number;
//   etaMin: number;
//   expiresAt: string;
//   pickupCodeRequired: boolean;
//   pickupAddress?: string;
//   riderRating?: number;
//   estimatedFare?: number;
// }

// /**
//  * Listens for ride offers sent to this driver. Only connects while `enabled`
//  * (i.e. while the driver is online). The offer clears itself when it expires,
//  * or when the ride is cancelled / taken.
//  */
// export function useRideOffers(enabled: boolean) {
//   const [offer, setOffer] = useState<RideOffer | null>(null);
//   const [secondsLeft, setSecondsLeft] = useState(0);
//   const [connected, setConnected] = useState(false);
//   const [socketError, setSocketError] = useState<string | null>(null);
//   const [lastEvent, setLastEvent] = useState<string | null>(null);

//   useEffect(() => {
//     if (!enabled) {
//       setOffer(null);
//       setConnected(false);
//       setSocketError(null);
//       return;
//     }
//     const socket = acquireRideSocket();
//     const onConnect = () => {
//       setConnected(true);
//       setSocketError(null);
//     };
//     const onError = (e: Error) => setSocketError(e.message);
//     const onDisconnect = () => setConnected(false);
//     const onOffer = (p: RideOffer) => {
//       console.log("[socket] ride.offer_sent", p);
//       setOffer(p);
//       // Make the request noticeable even if the screen is dimmed / app in background.
//       try {
//         navigator.vibrate?.([300, 150, 300]);
//         if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
//           navigator.serviceWorker?.ready
//             .then((reg) =>
//               reg.showNotification("New ride request", {
//                 body: p.pickupAddress ?? `${p.distanceKm} km away`,
//                 tag: `offer-${p.rideId}`,
//               }),
//             )
//             .catch(() => {});
//         }
//       } catch {
//         /* ignore */
//       }
//     };
//     const onGone = (p: { rideId?: string }) =>
//       setOffer((cur) => (cur && cur.rideId === p?.rideId ? null : cur));

//     socket.on("connect", onConnect);
//     socket.on("disconnect", onDisconnect);
//     socket.on("connect_error", onError);
//     const onAnyEvent = (name: string) => {
//       if (name !== "pong") setLastEvent(`${name} @ ${new Date().toLocaleTimeString()}`);
//     };
//     socket.onAny(onAnyEvent);
//     socket.on("ride.offer_sent", onOffer);
//     socket.on("ride.cancelled", onGone);
//     socket.on("ride.driver_assigned", onGone);
//     setConnected(socket.connected);

//     return () => {
//       socket.off("connect", onConnect);
//       socket.off("disconnect", onDisconnect);
//       socket.off("connect_error", onError);
//       socket.offAny(onAnyEvent);
//       socket.off("ride.offer_sent", onOffer);
//       socket.off("ride.cancelled", onGone);
//       socket.off("ride.driver_assigned", onGone);
//       releaseRideSocket();
//     };
//   }, [enabled]);

//   // Countdown + auto-expire.
//   useEffect(() => {
//     if (!offer) return;
//     const tick = () => {
//       const left = Math.ceil((new Date(offer.expiresAt).getTime() - Date.now()) / 1000);
//       if (left <= 0) setOffer(null);
//       else setSecondsLeft(left);
//     };
//     tick();
//     const id = window.setInterval(tick, 500);
//     return () => window.clearInterval(id);
//   }, [offer]);

//   return {
//     offer,
//     secondsLeft,
//     connected,
//     socketError,
//     lastEvent,
//     clearOffer: () => setOffer(null),
//   };
// }

// type Handler = (payload: any) => void;

// /**
//  * Subscribes to one ride's room and runs handlers for its lifecycle events,
//  * e.g. { "ride.cancelled": fn, "ride.completed": fn }. Re-subscribes after
//  * a reconnect.
//  */
// export function useRideEvents(rideId: string | undefined, handlers: Record<string, Handler>) {
//   const ref = useRef(handlers);
//   ref.current = handlers;

//   useEffect(() => {
//     if (!rideId) return;
//     const socket = acquireRideSocket();
//     const subscribe = () => socket.emit("ride.subscribe", { rideId }, (r: any) => console.log("[socket] subscribe", r));
//     // events.html: on reconnect re-subscribe AND fetch the ride once, because
//     // events fired while we were offline are lost. "reconnected" is optional.
//     let first = true;
//     const onConnect = () => {
//       subscribe();
//       if (!first) ref.current["reconnected"]?.(undefined);
//       first = false;
//     };
//     if (socket.connected) onConnect();
//     socket.on("connect", onConnect);

//     const names = Object.keys(ref.current).filter((n) => n !== "reconnected");
//     const wrapped = names.map((n) => {
//       const fn: Handler = (p) => {
//         if (p?.rideId && p.rideId !== rideId) return;
//         console.log(`[socket] ${n}`, p);
//         ref.current[n]?.(p);
//       };
//       socket.on(n, fn);
//       return [n, fn] as const;
//     });

//     return () => {
//       socket.off("connect", onConnect);
//       wrapped.forEach(([n, fn]) => socket.off(n, fn));
//       socket.emit("ride.unsubscribe", { rideId });
//       releaseRideSocket();
//     };
//   }, [rideId]);
// }

import { useEffect, useRef, useState } from "react";
import { acquireRideSocket, releaseRideSocket } from "../lib/rideSocket";

/** Payload of the `ride.offer_sent` event (docs/events.html #1). */
export interface RideOffer {
  rideId: string;
  driverId: string;
  attemptId: string;
  distanceKm: number;
  etaMin: number;
  expiresAt: string;
  pickupCodeRequired: boolean;
  pickupAddress?: string;
  riderRating?: number;
  estimatedFare?: number;
  /** Optional: rider named their own price (counter-offer flow). */
  riderOffer?: number;
  riderOfferPrice?: number;
  systemPrice?: number;
  /** Class the rider asked for, e.g. "economy". */
  requestedCategory?: string;
}

/**
 * Listens for ride offers sent to this driver. Only connects while `enabled`
 * (i.e. while the driver is online). The offer clears itself when it expires,
 * or when the ride is cancelled / taken.
 */
export function useRideOffers(enabled: boolean) {
  const [offer, setOffer] = useState<RideOffer | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [connected, setConnected] = useState(false);
  const [socketError, setSocketError] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<string | null>(null);
  // While a counter-offer is waiting on the rider the offer clock is paused
  // (the backend pauses its 45s clock too) and the rider has 60s to answer.
  const deadlineRef = useRef(0);
  const pausedAtRef = useRef<number | null>(null);
  const counterTimer = useRef<number | undefined>(undefined);
  // Set when the rider accepts our counter (ride.driver_assigned while we were waiting).
  const [assignedRideId, setAssignedRideId] = useState<string | null>(null);
  const endHold = () => {
    window.clearTimeout(counterTimer.current);
    pausedAtRef.current = null;
  };

  useEffect(() => {
    if (!enabled) {
      setOffer(null);
      setConnected(false);
      setSocketError(null);
      return;
    }
    const socket = acquireRideSocket();
    const onConnect = () => {
      setConnected(true);
      setSocketError(null);
    };
    const onError = (e: Error) => setSocketError(e.message);
    const onDisconnect = () => setConnected(false);
    const onOffer = (p: RideOffer) => {
      console.log("[socket] ride.offer_sent", p);
      endHold();
      setAssignedRideId(null);
      setOffer(p);
      // Make the request noticeable even if the screen is dimmed / app in background.
      try {
        navigator.vibrate?.([300, 150, 300]);
        if (
          "Notification" in window &&
          Notification.permission === "granted" &&
          document.hidden
        ) {
          navigator.serviceWorker?.ready
            .then((reg) =>
              reg.showNotification("New ride request", {
                body: p.pickupAddress ?? `${p.distanceKm} km away`,
                tag: `offer-${p.rideId}`,
              }),
            )
            .catch(() => {});
        }
      } catch {
        /* ignore */
      }
    };
    const onGone = (p: { rideId?: string }) =>
      setOffer((cur) => {
        if (cur && cur.rideId === p?.rideId) {
          endHold();
          return null;
        }
        return cur;
      });
    // The rider accepted our counter: the ride is ours. Keep the offer so the
    // screen can open the ride; someone else's "assigned" just closes the offer.
    const onAssigned = (p: { rideId?: string }) => {
      if (pausedAtRef.current !== null) setAssignedRideId(p?.rideId ?? null);
      else onGone(p);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onError);
    const onAnyEvent = (name: string) => {
      if (name !== "pong")
        setLastEvent(`${name} @ ${new Date().toLocaleTimeString()}`);
    };
    socket.onAny(onAnyEvent);
    socket.on("ride.offer_sent", onOffer);
    socket.on("ride.cancelled", onGone);
    socket.on("ride.driver_assigned", onAssigned);
    // Event name assumed from ride.counter_offered / ride.counter_withdrawn; the 60s timer covers it if it never fires.
    socket.on("ride.counter_rejected", onGone);
    setConnected(socket.connected);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onError);
      socket.offAny(onAnyEvent);
      socket.off("ride.offer_sent", onOffer);
      socket.off("ride.cancelled", onGone);
      socket.off("ride.driver_assigned", onAssigned);
      socket.off("ride.counter_rejected", onGone);
      releaseRideSocket();
    };
  }, [enabled]);

  // Countdown + auto-expire. Tolerates a device clock that disagrees with the
  // server: if expiresAt already looks past (or is invalid) when the offer
  // arrives, assume a 30s window instead of dismissing the request instantly.
  useEffect(() => {
    if (!offer) return;
    const rawLeft = new Date(offer.expiresAt).getTime() - Date.now();
    deadlineRef.current = rawLeft > 0 ? Date.now() + rawLeft : Date.now() + 30_000;
    const tick = () => {
      if (pausedAtRef.current !== null) return; // counter-offer waiting on the rider
      const left = Math.ceil((deadlineRef.current - Date.now()) / 1000);
      if (left <= 0) setOffer(null);
      else setSecondsLeft(left);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [offer]);

  useEffect(() => () => window.clearTimeout(counterTimer.current), []);

  return {
    offer,
    secondsLeft,
    connected,
    socketError,
    lastEvent,
    clearOffer: () => setOffer(null),
    /** The ride id the rider accepted our counter for (open the ride, then clearOffer). */
    assignedRideId,
    /**
     * true  = a counter-offer is waiting on the rider: pause the countdown and
     *         give up after 60s (the backend's counterExpiresAt);
     * false = back to the normal countdown (counter withdrawn).
     */
    holdOffer: (hold: boolean) => {
      if (hold && pausedAtRef.current === null) {
        pausedAtRef.current = Date.now();
        window.clearTimeout(counterTimer.current);
        counterTimer.current = window.setTimeout(() => {
          pausedAtRef.current = null;
          setOffer(null);
        }, 60_000);
      } else if (!hold && pausedAtRef.current !== null) {
        deadlineRef.current += Date.now() - pausedAtRef.current;
        endHold();
      }
    },
  };
}

type Handler = (payload: any) => void;

/**
 * Subscribes to one ride's room and runs handlers for its lifecycle events,
 * e.g. { "ride.cancelled": fn, "ride.completed": fn }. Re-subscribes after
 * a reconnect.
 */
export function useRideEvents(
  rideId: string | undefined,
  handlers: Record<string, Handler>,
) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    if (!rideId) return;
    const socket = acquireRideSocket();
    const subscribe = () =>
      socket.emit("ride.subscribe", { rideId }, (r: any) =>
        console.log("[socket] subscribe", r),
      );
    // events.html: on reconnect re-subscribe AND fetch the ride once, because
    // events fired while we were offline are lost. "reconnected" is optional.
    let first = true;
    const onConnect = () => {
      subscribe();
      if (!first) ref.current["reconnected"]?.(undefined);
      first = false;
    };
    if (socket.connected) onConnect();
    socket.on("connect", onConnect);

    const names = Object.keys(ref.current).filter((n) => n !== "reconnected");
    const wrapped = names.map((n) => {
      const fn: Handler = (p) => {
        if (p?.rideId && p.rideId !== rideId) return;
        console.log(`[socket] ${n}`, p);
        ref.current[n]?.(p);
      };
      socket.on(n, fn);
      return [n, fn] as const;
    });

    return () => {
      socket.off("connect", onConnect);
      wrapped.forEach(([n, fn]) => socket.off(n, fn));
      socket.emit("ride.unsubscribe", { rideId });
      releaseRideSocket();
    };
  }, [rideId]);
}
