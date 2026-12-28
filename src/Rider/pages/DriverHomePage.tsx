// import { useEffect, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { AnimatePresence, motion } from "framer-motion";
// import { ChevronRight, Star, X } from "lucide-react";
// import AddressAutocompleteInput from "../../components/map/AddressAutocompleteInput";
// import CollapsibleSheet from "../components/CollapsibleSheet";
// import { TopBar } from "../components/MapBackdrop";
// import RiderMap from "../components/RiderMap";
// import DriverBottomNav from "../components/DriverBottomNav";
// import SlideToConfirm from "../components/SlideToConfirm";
// import RideRequestCard from "../components/RideRequestCard";
// import { backdropMotion, sheetMotion } from "../components/motion";
// import { useRegisterDeviceToken } from "../hooks/useDeviceToken";
// import { useCurrentLocation } from "../../hooks/useCurrentLocation";
// import { useDriverLiveLocation } from "../hooks/useDriverLiveLocation";
// import {
//   useAvailabilityStatus,
//   useGoOffline,
//   useGoOnline,
//   useUpdateLocation,
// } from "../hooks/useDriverAvailability";
// import {
//   useActiveDriverRide,
//   useDriverRideDetails,
// } from "../hooks/useDriverRideDetails";
// import { useRideOffers, type RideOffer } from "../hooks/useRideSocket";
// import {
//   useAcceptMatch,
//   useDeclineMatch,
//   useCounterOffer,
//   useEnRoute,
//   useWithdrawCounter,
// } from "../hooks/useDriverRide";
// import { useDriverVehicle } from "../hooks/useAccountVehicle";
// import { buildOfferView } from "../lib/offerView";
// import { useReceivedRatings } from "../hooks/useRatings";
// import { useEarningsSummary } from "../hooks/useEarnings";
// import { getPeriod } from "../lib/earningsMap";
// import { getFcmToken, getStoredFcmToken, storeFcmToken } from "../lib/fcm";
// import { useVehicleAssessment } from "../hooks/useAssessment";

// export default function DriverHomePage() {
//   const navigate = useNavigate();
//   const registerToken = useRegisterDeviceToken();
//   const { coords: firstFix } = useCurrentLocation();
//   const liveLoc = useDriverLiveLocation();
//   // Map can fall back to an approximate (IP-based) position, but availability
//   // must use REAL GPS only: an IP guess can put the driver in another city,
//   // and then the backend never offers them nearby rides.
//   const coords: any = liveLoc ?? firstFix;
//   const gpsCoords: any = liveLoc;
//   const status = useAvailabilityStatus();
//   const goOnline = useGoOnline();
//   const { assessment, isSuccess: assessmentLoaded } = useVehicleAssessment();
//   const goOffline = useGoOffline();
//   const sendLocation = useUpdateLocation();
//   const isOnline = status.data === true;

//   // Real rating: average of what passengers gave (same data as Account → My ratings).
//   const receivedRatings = useReceivedRatings();
//   const rated = (receivedRatings.data?.pages ?? []).flatMap((p) => p.items);
//   const ratingText = (
//     rated.length ? rated.reduce((sum, r) => sum + r.stars, 0) / rated.length : 0
//   ).toFixed(1);

//   // Real "Today's Earnings" from /ride-drivers/earnings/detail for today.
//   const todaySummary = useEarningsSummary("daily", getPeriod("daily", 1));
//   const todayEarnings = `₦${(todaySummary.data?.earning ?? 0).toLocaleString(
//     "en-NG",
//     {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     },
//   )}`;
//   const [availError, setAvailError] = useState<string | null>(null);
//   const [sheetOpen, setSheetOpen] = useState(true);
//   // Place search (search icon, top-left of the map).
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [searchText, setSearchText] = useState("");
//   const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);
//   const closeSearch = () => {
//     setSearchOpen(false);
//     setSearchText("");
//     setFocus(null);
//   };
//   // Live ride offers over Socket.IO (events.html: ride.offer_sent).
//   const { offer, secondsLeft, connected, clearOffer, holdOffer, assignedRideId } = useRideOffers(isOnline);
//   const declineOffer = useDeclineMatch();
//   const acceptOffer = useAcceptMatch();
//   const goEnRoute = useEnRoute();
//   const [offerError, setOfferError] = useState<string | null>(null);
//   // The offer event only carries ids / distance / ETA, so load the ride itself
//   // (GET /rides/driver/:rideId) to show the fare, pickup and dropoff.
//   const offerRide = useDriverRideDetails(offer?.rideId).data;
//   const offerFare = offer?.estimatedFare ?? offerRide?.fare;
//   // Who is asking for the ride (name / photo / rating) so the driver knows
//   // the passenger before accepting. Name is "Passenger" until the ride loads.
//   const offerPassengerName =
//     offerRide?.passengerName && offerRide.passengerName !== "Passenger"
//       ? offerRide.passengerName
//       : undefined;
//   const offerPassengerPhoto = offerRide?.passengerPhoto;
//   const offerPassengerInitials = offerRide?.passengerInitials ?? "P";
//   const offerRating = offer?.riderRating ?? offerRide?.passengerRating;
//   const offerPickup =
//     offer?.pickupAddress ??
//     (offerRide?.pickupAddress && offerRide.pickupAddress !== "—"
//       ? offerRide.pickupAddress
//       : undefined);
//   const offerDropoff =
//     offerRide?.dropoffAddress && offerRide.dropoffAddress !== "—"
//       ? offerRide.dropoffAddress
//       : undefined;
//   // The backend gives up on a ride (no_drivers_found) or the rider cancels:
//   // the offer can't be accepted any more.
//   const offerClosed = [
//     "no_drivers_found",
//     "cancelled",
//     "closed",
//     "paid",
//     "ride_completed",
//   ].includes(offerRide?.status ?? "");
//   // Which request screen to show (rider's offer / system price / lower grade),
//   // from the offer, the ride and this driver's own vehicle.
//   const { data: driverVehicle } = useDriverVehicle();
//   const offerView = buildOfferView(offer, offerRide, {
//     category: driverVehicle?.category,
//     grade: assessment.grade,
//     tier: assessment.tier,
//   });
//   // A ride already assigned to this driver (e.g. after a refresh).
//   const active = useActiveDriverRide(isOnline);
//   const activeRideId = active.data?.rideId;
//   const openRide = (rideId?: string, offerData?: RideOffer) =>
//     navigate(
//       rideId
//         ? `/driver/ride?rideId=${encodeURIComponent(rideId)}`
//         : "/driver/ride",
//       {
//         state: rideId ? { rideId, offer: offerData } : undefined,
//       },
//     );

//   // Drag-to-accept on the request card: accept the match, tell the backend we
//   // are on our way, then open the ride screen already on the "heading to pickup" step.
//   const acceptCurrentOffer = async () => {
//     if (!offer) return;
//     setOfferError(null);
//     try {
//       await acceptOffer.mutateAsync(offer.rideId);
//       await goEnRoute.mutateAsync(offer.rideId);
//       const o = { ...offer, estimatedFare: offerFare, pickupAddress: offerPickup };
//       clearOffer();
//       navigate(`/driver/ride?rideId=${encodeURIComponent(o.rideId)}`, {
//         state: { rideId: o.rideId, offer: o, accepted: true },
//       });
//     } catch (e: any) {
//       setOfferError(e?.message ?? "Couldn't accept this ride. Please try again.");
//     }
//   };
//   const declineCurrentOffer = () => {
//     if (!offer) return;
//     declineOffer.mutate({ rideId: offer.rideId, reason: "Declined" });
//     clearOffer();
//   };
//   // Counter-offer: PATCH /rides/:id/match/counter-offer (one per offer). While it
//   // waits the countdown is paused; the rider accepts (ride.driver_assigned, handled
//   // below) or rejects it, or the 60s runs out and the request closes.
//   const counter = useCounterOffer();
//   const withdrawCounter = useWithdrawCounter();
//   const sendCounterOffer = async (amount: number) => {
//     if (!offer) return;
//     await counter.mutateAsync({ rideId: offer.rideId, counterPrice: amount });
//   };
//   const withdrawCounterOffer = async () => {
//     if (!offer) return;
//     await withdrawCounter.mutateAsync(offer.rideId);
//   };
//   // The rider accepted our counter: tell the backend we're on our way, open the ride.
//   useEffect(() => {
//     if (!assignedRideId || !offer || assignedRideId !== offer.rideId) return;
//     (async () => {
//       try {
//         await goEnRoute.mutateAsync(offer.rideId);
//       } catch {
//         /* the ride screen can retry */
//       }
//       const o = { ...offer, estimatedFare: offerView.riderOffer ?? offerFare, pickupAddress: offerPickup };
//       clearOffer();
//       navigate(`/driver/ride?rideId=${encodeURIComponent(o.rideId)}`, {
//         state: { rideId: o.rideId, offer: o, accepted: true },
//       });
//     })();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [assignedRideId]);
//   // A new request starts with a clean slate.
//   useEffect(() => setOfferError(null), [offer?.rideId]);

//   const handleOnline = () => {
//     // Expired vehicle assessment: can't take new trips until re-assessed.
//     if (assessmentLoaded && assessment.fromApi && assessment.status === "expired") {
//       navigate("/driver/assessment-required");
//       return;
//     }
//     if (!gpsCoords) {
//       setAvailError(
//         "Can't get your GPS location. Turn on Location (GPS) and allow it for this app, then try again.",
//       );
//       return;
//     }
//     setAvailError(null);
//     goOnline.mutate(
//       { lat: gpsCoords.latitude, lng: gpsCoords.longitude },
//       { onError: (e: any) => setAvailError(e.message) },
//     );
//   };
//   const handleOffline = () => {
//     setAvailError(null);
//     goOffline.mutate("I'm done for the day", {
//       onError: (e: any) => setAvailError(e.message),
//     });
//   };

//   // While online, push the driver's position to the backend every 10s.
//   const coordsRef = useRef(gpsCoords);
//   coordsRef.current = gpsCoords;
//   useEffect(() => {
//     if (!isOnline) return;
//     const tick = () => {
//       const c: any = coordsRef.current;
//       if (!c) return;
//       sendLocation.mutate({
//         lat: c.latitude,
//         lng: c.longitude,
//         ...(typeof c.heading === "number"
//           ? { heading: Math.round(c.heading) }
//           : {}),
//         ...(typeof c.speed === "number" ? { speed: c.speed } : {}),
//       });
//     };
//     tick();
//     const id = window.setInterval(tick, 10_000);
//     return () => window.clearInterval(id);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isOnline]);

//   // Register this device for push once per session (POST /notifications/device-token).
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       try {
//         const token = await getFcmToken();
//         if (!token || cancelled || token === getStoredFcmToken()) return;
//         await registerToken.mutateAsync({ token, platform: "android" });
//         storeFcmToken(token);
//       } catch (e) {
//         console.warn("[notifications] device token registration failed:", e);
//       }
//     })();
//     return () => {
//       cancelled = true;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   return (
//     <div className="font-outfit relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white">
//       {/* ========================= MAP ========================== */}
//       <div className="relative flex-1 min-h-0">
//         <RiderMap focus={focus} waiting={isOnline}>
//           {searchOpen ? (
//             <div className="absolute inset-x-0 top-0 z-40 px-4 pt-[calc(env(safe-area-inset-top,0px)+16px)]">
//               <div className="flex items-center gap-2 py-1 pl-4 pr-1 bg-white rounded-full shadow-md">
//                 <AddressAutocompleteInput
//                   value={searchText}
//                   onChange={setSearchText}
//                   onSelect={(r) => {
//                     setSearchText(r.address);
//                     setFocus({ lat: r.lat, lng: r.lng });
//                   }}
//                   biasLocation={
//                     coords
//                       ? { lat: coords.latitude, lng: coords.longitude }
//                       : undefined
//                   }
//                   placeholder="Search a place or address"
//                   className="flex-1"
//                   inputClassName="w-full bg-transparent py-2 text-sm text-[#1F2937] outline-none"
//                 />
//                 <button
//                   type="button"
//                   onClick={closeSearch}
//                   aria-label="Close search"
//                   className="flex h-9 w-9 items-center justify-center rounded-full text-[#1F2937]"
//                 >
//                   <X size={18} />
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <TopBar onSearch={() => setSearchOpen(true)} />
//           )}

//           {/* Online status pill (top bar): blinking dot + tap to go offline */}
//           {isOnline && !searchOpen && (
//             <div className="absolute left-1/2 top-[calc(env(safe-area-inset-top,0px)+16px)] z-30 w-[calc(100%-112px)] max-w-[240px] -translate-x-1/2">
//               <button
//                 type="button"
//                 onClick={handleOffline}
//                 disabled={goOffline.isPending}
//                 aria-label="Go offline"
//                 className="flex h-11 w-full items-center justify-between gap-2 rounded-full bg-white pl-4 pr-1.5 text-sm font-semibold text-[#1F2937] shadow-md transition active:scale-[0.98] disabled:opacity-60"
//               >
//                 <span className="flex items-center gap-2">
//                   <span className="relative flex h-2.5 w-2.5">
//                     <span className="sd-dot-ping absolute inset-0 rounded-full bg-[#12B76A]" />
//                     <span className="sd-blink relative h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
//                   </span>
//                   Online
//                 </span>
//                 <span className="rounded-full bg-[#FDECEC] px-3 py-2 text-xs font-bold text-[#E53935]">
//                   {goOffline.isPending ? "Going offline…" : "Go offline"}
//                 </span>
//               </button>
//               {availError && (
//                 <p className="mt-2 rounded-lg bg-white px-2 py-1 text-center text-xs font-semibold text-[#E53935] shadow">
//                   {availError}
//                 </p>
//               )}
//             </div>
//           )}
//         </RiderMap>
//       </div>

//       {/* ========================= BOTTOM SHEET ========================== */}
//       <CollapsibleSheet
//         open={sheetOpen}
//         onOpenChange={setSheetOpen}
//         peek={
//           !sheetOpen && (
//             <p className="pb-1 text-center text-xs text-[#4B5768]">
//               {isOnline
//                 ? connected
//                   ? "You're online"
//                   : "Connecting…"
//                 : "You're offline"}{" "}
//               · tap to open
//             </p>
//           )
//         }
//       >
//         {/* status */}
//         <div className="flex items-center gap-3 pt-1 pb-3">
//           <span className="relative flex w-3 h-3 shrink-0">
//             {isOnline && connected && (
//               <span className="sd-dot-ping absolute inset-0 rounded-full bg-[#12B76A]" />
//             )}
//             <span
//               className={`relative h-3 w-3 rounded-full ${
//                 !isOnline
//                   ? "bg-[#9AA5B8]"
//                   : connected
//                     ? "sd-blink bg-[#12B76A]"
//                     : "sd-blink bg-[#F59E0B]"
//               }`}
//             />
//           </span>
//           <div className="min-w-0">
//             <p className="text-base font-bold leading-tight text-[#1F2937]">
//               {!isOnline
//                 ? "You're offline"
//                 : connected
//                   ? "You're online"
//                   : "Connecting…"}
//             </p>
//             <p className="text-xs text-[#6B7689]">
//               {!isOnline
//                 ? "Go online to start receiving ride requests"
//                 : connected
//                   ? "Finding ride requests near you…"
//                   : "Reaching the ride network, hang on"}
//             </p>
//           </div>
//         </div>

//         {!isOnline && (
//           <SlideToConfirm
//             label="Drag to go Online"
//             busyLabel="Going online…"
//             tone="green"
//             busy={goOnline.isPending}
//             onConfirm={handleOnline}
//           />
//         )}

//         {availError && !isOnline && (
//           <p className="mt-2 text-center text-xs font-semibold text-[#E53935]">
//             {availError}
//           </p>
//         )}

//         {/* Today's earnings */}
//         <button
//           type="button"
//           onClick={() => navigate("/driver/earnings")}
//           className="mt-4 flex w-full items-center justify-between rounded-2xl bg-gradient-to-br from-[#7A4DB5] to-[#4B2A7B] px-4 py-3.5 text-left text-white shadow-md transition active:scale-[0.99]"
//         >
//           <div>
//             <p className="text-xs font-medium text-white/75">Today's Earnings</p>
//             <p className="mt-0.5 text-2xl font-extrabold tracking-tight">
//               {todayEarnings}
//             </p>
//           </div>
//           <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/15">
//             <ChevronRight size={18} />
//           </span>
//         </button>

//         {/* Drive score / rating */}
//         <div className="grid grid-cols-2 gap-3 mt-3">
//           <div className="rounded-2xl border border-[#EEF0F4] bg-[#FAFAFC] px-4 py-3">
//             <p className="text-xs font-medium text-[#6B7689]">Drive score</p>
//             <p className="mt-1 text-xl font-extrabold text-[#1F2937]">93%</p>
//           </div>
//           <div className="rounded-2xl border border-[#EEF0F4] bg-[#FAFAFC] px-4 py-3">
//             <p className="text-xs font-medium text-[#6B7689]">Current Rating</p>
//             <p className="mt-1 flex items-center gap-1 text-xl font-extrabold text-[#1F2937]">
//               {ratingText}{" "}
//               <Star size={17} className="fill-[#F4C542] text-[#F4C542]" />
//             </p>
//           </div>
//         </div>

//         {isOnline && activeRideId && (
//           <button
//             type="button"
//             onClick={() => openRide(activeRideId)}
//             className="mt-3 w-full rounded-2xl border border-[#6E43A3] py-2.5 text-sm font-semibold text-[#6E43A3]"
//           >
//             Continue current ride
//           </button>
//         )}
//       </CollapsibleSheet>

//       {/* ===================== RIDE REQUEST CARD ===================== */}
//       <AnimatePresence>
//         {offer && (
//           <motion.div
//             key={offer.rideId}
//             {...backdropMotion}
//             exit={{ opacity: 0 }}
//             className="absolute inset-0 z-30 flex items-end bg-black/30"
//           >
//             <motion.div
//               {...sheetMotion}
//               exit={{ y: 100, opacity: 0 }}
//               className="w-full px-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)]"
//             >
//               <RideRequestCard
//                 view={offerView}
//                 passengerName={offerPassengerName}
//                 passengerPhoto={offerPassengerPhoto}
//                 passengerInitials={offerPassengerInitials}
//                 rating={offerRating}
//                 etaLabel={`${offer.etaMin} min away`}
//                 pickupAddress={offerPickup}
//                 dropoffAddress={offerDropoff}
//                 secondsLeft={secondsLeft}
//                 unavailable={offerClosed}
//                 accepting={acceptOffer.isPending || goEnRoute.isPending}
//                 error={offerError}
//                 onAccept={acceptCurrentOffer}
//                 onDecline={declineCurrentOffer}
//                 onCounter={sendCounterOffer}
//                 onWithdrawCounter={withdrawCounterOffer}
//                 onModeChange={(m) => holdOffer(m === "sent")}
//               />
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <DriverBottomNav
//         active="home"
//         onChange={(tab) => {
//           if (tab === "rides") navigate("/driver/rides");
//           if (tab === "earnings") navigate("/driver/earnings");
//           if (tab === "account") navigate("/driver/account");
//         }}
//       />
//     </div>
//   );
// }

// import { useEffect, useRef, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { ChevronsRight, ChevronsLeft, Star, MapPin, X } from "lucide-react";
// import AddressAutocompleteInput from "../../components/map/AddressAutocompleteInput";
// import CollapsibleSheet from "../components/CollapsibleSheet";
// import { TopBar } from "../components/MapBackdrop";
// import RiderMap from "../components/RiderMap";
// import DriverBottomNav from "../components/DriverBottomNav";
// import { useRegisterDeviceToken } from "../hooks/useDeviceToken";
// import { useCurrentLocation } from "../../hooks/useCurrentLocation";
// import { useDriverLiveLocation } from "../hooks/useDriverLiveLocation";
// import {
//   useAvailabilityStatus,
//   useGoOffline,
//   useGoOnline,
//   useUpdateLocation,
// } from "../hooks/useDriverAvailability";
// import {
//   useActiveDriverRide,
//   useDriverRideDetails,
// } from "../hooks/useDriverRideDetails";
// import { useRideOffers, type RideOffer } from "../hooks/useRideSocket";
// import { useDeclineMatch } from "../hooks/useDriverRide";
// import { naira } from "../lib/rideMap";
// import { useReceivedRatings } from "../hooks/useRatings";
// import { useEarningsSummary } from "../hooks/useEarnings";
// import { getPeriod } from "../lib/earningsMap";
// import { getFcmToken, getStoredFcmToken, storeFcmToken } from "../lib/fcm";

// export default function DriverHomePage() {
//   const navigate = useNavigate();
//   const registerToken = useRegisterDeviceToken();
//   const { coords: firstFix } = useCurrentLocation();
//   const liveLoc = useDriverLiveLocation();
//   // Map can fall back to an approximate (IP-based) position, but availability
//   // must use REAL GPS only: an IP guess can put the driver in another city,
//   // and then the backend never offers them nearby rides.
//   const coords: any = liveLoc ?? firstFix;
//   const gpsCoords: any = liveLoc;
//   const status = useAvailabilityStatus();
//   const goOnline = useGoOnline();
//   const goOffline = useGoOffline();
//   const sendLocation = useUpdateLocation();
//   const isOnline = status.data === true;

//   // Real rating: average of what passengers gave (same data as Account → My ratings).
//   const receivedRatings = useReceivedRatings();
//   const rated = (receivedRatings.data?.pages ?? []).flatMap((p) => p.items);
//   const ratingText = (
//     rated.length ? rated.reduce((sum, r) => sum + r.stars, 0) / rated.length : 0
//   ).toFixed(1);

//   // Real "Today's Earnings" from /ride-drivers/earnings/detail for today.
//   const todaySummary = useEarningsSummary("daily", getPeriod("daily", 1));
//   const todayEarnings = `₦${(todaySummary.data?.earning ?? 0).toLocaleString(
//     "en-NG",
//     {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2,
//     },
//   )}`;
//   const [availError, setAvailError] = useState<string | null>(null);
//   const [sheetOpen, setSheetOpen] = useState(true);
//   // Place search (search icon, top-left of the map).
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [searchText, setSearchText] = useState("");
//   const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);
//   const closeSearch = () => {
//     setSearchOpen(false);
//     setSearchText("");
//     setFocus(null);
//   };
//   // Live ride offers over Socket.IO (events.html: ride.offer_sent).
//   const { offer, secondsLeft, connected, clearOffer } = useRideOffers(isOnline);
//   const declineOffer = useDeclineMatch();
//   // The offer event only carries ids / distance / ETA, so load the ride itself
//   // (GET /rides/driver/:rideId) to show the fare, pickup and dropoff.
//   const offerRide = useDriverRideDetails(offer?.rideId).data;
//   const offerFare = offer?.estimatedFare ?? offerRide?.fare;
//   const offerPickup =
//     offer?.pickupAddress ??
//     (offerRide?.pickupAddress && offerRide.pickupAddress !== "—"
//       ? offerRide.pickupAddress
//       : undefined);
//   const offerDropoff =
//     offerRide?.dropoffAddress && offerRide.dropoffAddress !== "—"
//       ? offerRide.dropoffAddress
//       : undefined;
//   // The backend gives up on a ride (no_drivers_found) or the rider cancels:
//   // the offer can't be accepted any more.
//   const offerClosed = [
//     "no_drivers_found",
//     "cancelled",
//     "closed",
//     "paid",
//     "ride_completed",
//   ].includes(offerRide?.status ?? "");
//   // A ride already assigned to this driver (e.g. after a refresh).
//   const active = useActiveDriverRide(isOnline);
//   const activeRideId = active.data?.rideId;
//   const openRide = (rideId?: string, offerData?: RideOffer) =>
//     navigate(
//       rideId
//         ? `/driver/ride?rideId=${encodeURIComponent(rideId)}`
//         : "/driver/ride",
//       {
//         state: rideId ? { rideId, offer: offerData } : undefined,
//       },
//     );

//   const handleOnline = () => {
//     if (!gpsCoords) {
//       setAvailError(
//         "Can't get your GPS location. Turn on Location (GPS) and allow it for this app, then try again.",
//       );
//       return;
//     }
//     setAvailError(null);
//     goOnline.mutate(
//       { lat: gpsCoords.latitude, lng: gpsCoords.longitude },
//       { onError: (e: any) => setAvailError(e.message) },
//     );
//   };
//   const handleOffline = () => {
//     setAvailError(null);
//     goOffline.mutate("I'm done for the day", {
//       onError: (e: any) => setAvailError(e.message),
//     });
//   };

//   // While online, push the driver's position to the backend every 10s.
//   const coordsRef = useRef(gpsCoords);
//   coordsRef.current = gpsCoords;
//   useEffect(() => {
//     if (!isOnline) return;
//     const tick = () => {
//       const c: any = coordsRef.current;
//       if (!c) return;
//       sendLocation.mutate({
//         lat: c.latitude,
//         lng: c.longitude,
//         ...(typeof c.heading === "number"
//           ? { heading: Math.round(c.heading) }
//           : {}),
//         ...(typeof c.speed === "number" ? { speed: c.speed } : {}),
//       });
//     };
//     tick();
//     const id = window.setInterval(tick, 10_000);
//     return () => window.clearInterval(id);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isOnline]);

//   // Register this device for push once per session (POST /notifications/device-token).
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       try {
//         const token = await getFcmToken();
//         if (!token || cancelled || token === getStoredFcmToken()) return;
//         await registerToken.mutateAsync({ token, platform: "android" });
//         storeFcmToken(token);
//       } catch (e) {
//         console.warn("[notifications] device token registration failed:", e);
//       }
//     })();
//     return () => {
//       cancelled = true;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   return (
//     <div className="font-outfit relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white">
//       {/* ========================= MAP ========================== */}
//       <div className="relative flex-1 min-h-0">
//         <RiderMap focus={focus}>
//           {searchOpen ? (
//             <div className="absolute inset-x-0 top-0 z-40 px-4 pt-[calc(env(safe-area-inset-top,0px)+16px)]">
//               <div className="flex items-center gap-2 py-1 pl-4 pr-1 bg-white rounded-full shadow-md">
//                 <AddressAutocompleteInput
//                   value={searchText}
//                   onChange={setSearchText}
//                   onSelect={(r) => {
//                     setSearchText(r.address);
//                     setFocus({ lat: r.lat, lng: r.lng });
//                   }}
//                   biasLocation={
//                     coords
//                       ? { lat: coords.latitude, lng: coords.longitude }
//                       : undefined
//                   }
//                   placeholder="Search a place or address"
//                   className="flex-1"
//                   inputClassName="w-full bg-transparent py-2 text-sm text-[#1F2937] outline-none"
//                 />
//                 <button
//                   type="button"
//                   onClick={closeSearch}
//                   aria-label="Close search"
//                   className="flex h-9 w-9 items-center justify-center rounded-full text-[#1F2937]"
//                 >
//                   <X size={18} />
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <TopBar onSearch={() => setSearchOpen(true)} />
//           )}

//           {/* Online -> Offline toggle pill (top bar), only shown while online */}
//           {isOnline && !searchOpen && (
//             <div className="absolute left-1/2 top-[calc(env(safe-area-inset-top,0px)+16px)] z-30 w-[calc(100%-96px)] max-w-[260px] -translate-x-1/2">
//               <button
//                 type="button"
//                 onClick={handleOffline}
//                 disabled={goOffline.isPending}
//                 className="flex w-full items-center justify-between rounded-full bg-[#B9BFC9] px-3 py-2.5 text-sm font-semibold text-white shadow-md transition"
//               >
//                 <ChevronsLeft size={18} />
//                 <span>Go Offline</span>
//                 <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white/30">
//                   <ChevronsLeft size={14} />
//                 </span>
//               </button>
//               {availError && (
//                 <p className="mt-2 rounded-lg bg-white px-2 py-1 text-center text-xs font-semibold text-[#E53935] shadow">
//                   {availError}
//                 </p>
//               )}
//             </div>
//           )}
//         </RiderMap>
//       </div>

//       {/* ========================= BOTTOM SHEET ========================== */}
//       <CollapsibleSheet
//         open={sheetOpen}
//         onOpenChange={setSheetOpen}
//         peek={
//           !sheetOpen && (
//             <p className="pb-1 text-center text-xs text-[#4B5768]">
//               {isOnline
//                 ? connected
//                   ? "You're online"
//                   : "Connecting…"
//                 : "You're offline"}{" "}
//               · tap to open
//             </p>
//           )
//         }
//       >
//         {!isOnline && (
//           <>
//             <p className="mb-2 text-center text-sm text-[#4B5768]">
//               Go online to get more bookings
//             </p>

//             <button
//               type="button"
//               onClick={handleOnline}
//               disabled={goOnline.isPending}
//               className="flex w-full items-center justify-between rounded-2xl bg-[#12B76A] px-2 py-3 text-base font-bold text-white shadow-sm transition active:scale-[0.99]"
//             >
//               <span className="flex items-center justify-center w-8 h-8 border-2 rounded-xl border-white/70">
//                 <ChevronsRight size={18} />
//               </span>
//               <span>
//                 {goOnline.isPending ? "Going online..." : "Drag to go Online"}
//               </span>
//               <ChevronsRight size={18} />
//             </button>
//           </>
//         )}

//         {isOnline && (
//           <p className="mt-2 text-center text-xs text-[#4B5768]">
//             {connected ? (
//               <span className="font-semibold text-[#12B76A]">
//                 You're online, waiting for rides
//               </span>
//             ) : (
//               <span className="font-semibold text-[#E53935]">Connecting…</span>
//             )}
//           </p>
//         )}

//         {availError && (
//           <p className="mt-2 text-center text-xs font-semibold text-[#E53935]">
//             {availError}
//           </p>
//         )}

//         {/* Today's earnings */}
//         <button
//           type="button"
//           onClick={() => navigate("/driver/earnings")}
//           className="flex items-center justify-between w-full px-4 py-3 mt-3 text-left border border-gray-100 shadow-sm rounded-2xl"
//         >
//           <div>
//             <p className="text-sm text-[#4B5768]">Today's Earnings</p>
//             <p className="mt-1 text-xl font-extrabold text-[#1F2937]">
//               {todayEarnings}
//             </p>
//           </div>
//           <span className="text-gray-300">›</span>
//         </button>

//         {/* Drive score / rating */}
//         <div className="grid grid-cols-2 gap-3 mt-3">
//           <div className="px-4 py-3 border border-gray-100 shadow-sm rounded-2xl">
//             <div className="flex items-center justify-between">
//               <p className="text-sm text-[#4B5768]">Drive score</p>
//               <span className="text-gray-300">›</span>
//             </div>
//             <p className="mt-1 text-lg font-extrabold text-[#1F2937]">93%</p>
//           </div>
//           <div className="px-4 py-3 border border-gray-100 shadow-sm rounded-2xl">
//             <div className="flex items-center justify-between">
//               <p className="text-sm text-[#4B5768]">Current Rating</p>
//               <span className="text-gray-300">›</span>
//             </div>
//             <p className="mt-1 flex items-center gap-1 text-lg font-extrabold text-[#1F2937]">
//               {ratingText}{" "}
//               <Star size={16} className="fill-[#F4C542] text-[#F4C542]" />
//             </p>
//           </div>
//         </div>

//         {isOnline && activeRideId && (
//           <button
//             type="button"
//             onClick={() => openRide(activeRideId)}
//             className="mt-3 w-full rounded-2xl border border-[#6E43A3] py-2.5 text-sm font-semibold text-[#6E43A3]"
//           >
//             Continue current ride
//           </button>
//         )}
//       </CollapsibleSheet>

//       {/* ===================== RIDE REQUEST MODAL ===================== */}
//       {offer && (
//         <div className="absolute inset-0 z-30 flex items-end bg-black/40">
//           <div className="w-full rounded-t-[28px] bg-white p-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)]">
//             <div className="flex items-center justify-between">
//               <p className="text-base font-bold text-[#1F2937]">
//                 New ride request
//               </p>
//               <span className="rounded-full bg-[#F3E8FF] px-3 py-1 text-xs font-bold text-[#6E43A3]">
//                 {secondsLeft}s
//               </span>
//             </div>
//             <p className="mt-2 text-2xl font-extrabold text-[#1F2937]">
//               {naira(offerFare)}
//             </p>
//             {offerClosed && (
//               <p className="mt-1 text-xs font-semibold text-[#E53935]">
//                 This request is no longer available.
//               </p>
//             )}
//             {offer.riderRating !== undefined && (
//               <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-[#1F2937]">
//                 <Star size={13} className="fill-[#F4C542] text-[#F4C542]" />{" "}
//                 {offer.riderRating.toFixed(1)}
//               </p>
//             )}
//             <div className="mt-2 space-y-1 text-xs text-[#4B5768]">
//               <p>
//                 {offer.etaMin} min · {offer.distanceKm} km away
//               </p>
//               {offerPickup && (
//                 <p className="flex items-start gap-1">
//                   <MapPin size={14} className="mt-0.5 shrink-0" /> Pickup:{" "}
//                   {offerPickup}
//                 </p>
//               )}
//               {offerDropoff && (
//                 <p className="flex items-start gap-1">
//                   <MapPin size={14} className="mt-0.5 shrink-0" /> Dropoff:{" "}
//                   {offerDropoff}
//                 </p>
//               )}
//             </div>
//             <button
//               type="button"
//               disabled={offerClosed}
//               onClick={() => {
//                 const o = {
//                   ...offer,
//                   estimatedFare: offerFare,
//                   pickupAddress: offerPickup,
//                 };
//                 clearOffer();
//                 openRide(o.rideId, o);
//               }}
//               className="mt-4 w-full rounded-2xl bg-[#6E43A3] py-3 text-base font-bold text-white disabled:opacity-50"
//             >
//               View request
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 declineOffer.mutate({
//                   rideId: offer.rideId,
//                   reason: "Declined",
//                 });
//                 clearOffer();
//               }}
//               className="w-full py-2 mt-2 text-sm font-semibold text-[#E53935]"
//             >
//               Decline
//             </button>
//           </div>
//         </div>
//       )}

//       <DriverBottomNav
//         active="home"
//         onChange={(tab) => {
//           if (tab === "rides") navigate("/driver/rides");
//           if (tab === "earnings") navigate("/driver/earnings");
//           if (tab === "account") navigate("/driver/account");
//         }}
//       />
//     </div>
//   );
// }

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Star, X } from "lucide-react";
import AddressAutocompleteInput from "../../components/map/AddressAutocompleteInput";
import CollapsibleSheet from "../components/CollapsibleSheet";
import { TopBar } from "../components/MapBackdrop";
import RiderMap from "../components/RiderMap";
import DriverBottomNav from "../components/DriverBottomNav";
import SlideToConfirm from "../components/SlideToConfirm";
import RideRequestCard from "../components/RideRequestCard";
import { backdropMotion, sheetMotion } from "../components/motion";
import { useRegisterDeviceToken } from "../hooks/useDeviceToken";
import { useCurrentLocation } from "../../hooks/useCurrentLocation";
import { useDriverLiveLocation } from "../hooks/useDriverLiveLocation";
import {
  useAvailabilityStatus,
  useGoOffline,
  useGoOnline,
  useUpdateLocation,
} from "../hooks/useDriverAvailability";
import {
  useActiveDriverRide,
  useDriverRideDetails,
} from "../hooks/useDriverRideDetails";
import { useRideOffers, type RideOffer } from "../hooks/useRideSocket";
import {
  useAcceptMatch,
  useDeclineMatch,
  useCounterOffer,
  useEnRoute,
  useWithdrawCounter,
} from "../hooks/useDriverRide";
import { useDriverVehicle } from "../hooks/useAccountVehicle";
import { buildOfferView } from "../lib/offerView";
import { useReceivedRatings } from "../hooks/useRatings";
import { useEarningsSummary } from "../hooks/useEarnings";
import { getPeriod } from "../lib/earningsMap";
import { getFcmToken, getStoredFcmToken, storeFcmToken } from "../lib/fcm";
import { useVehicleAssessment } from "../hooks/useAssessment";
import VehicleReminder from "../components/VehicleReminder";

export default function DriverHomePage() {
  const navigate = useNavigate();
  const registerToken = useRegisterDeviceToken();
  const { coords: firstFix } = useCurrentLocation();
  const liveLoc = useDriverLiveLocation();
  // Map can fall back to an approximate (IP-based) position, but availability
  // must use REAL GPS only: an IP guess can put the driver in another city,
  // and then the backend never offers them nearby rides.
  const coords: any = liveLoc ?? firstFix;
  const gpsCoords: any = liveLoc;
  const status = useAvailabilityStatus();
  const goOnline = useGoOnline();
  const { assessment, isSuccess: assessmentLoaded } = useVehicleAssessment();
  const goOffline = useGoOffline();
  const sendLocation = useUpdateLocation();
  const isOnline = status.data === true;

  // Real rating: average of what passengers gave (same data as Account → My ratings).
  const receivedRatings = useReceivedRatings();
  const rated = (receivedRatings.data?.pages ?? []).flatMap((p) => p.items);
  const ratingText = (
    rated.length ? rated.reduce((sum, r) => sum + r.stars, 0) / rated.length : 0
  ).toFixed(1);

  // Real "Today's Earnings" from /ride-drivers/earnings/detail for today.
  const todaySummary = useEarningsSummary("daily", getPeriod("daily", 1));
  const todayEarnings = `₦${(todaySummary.data?.earning ?? 0).toLocaleString(
    "en-NG",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;
  const [availError, setAvailError] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(true);
  // Place search (search icon, top-left of the map).
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);
  const closeSearch = () => {
    setSearchOpen(false);
    setSearchText("");
    setFocus(null);
  };
  // Live ride offers over Socket.IO (events.html: ride.offer_sent).
  const {
    offer,
    secondsLeft,
    connected,
    clearOffer,
    holdOffer,
    assignedRideId,
  } = useRideOffers(isOnline);
  const declineOffer = useDeclineMatch();
  const acceptOffer = useAcceptMatch();
  const goEnRoute = useEnRoute();
  const [offerError, setOfferError] = useState<string | null>(null);
  // The offer event only carries ids / distance / ETA, so load the ride itself
  // (GET /rides/driver/:rideId) to show the fare, pickup and dropoff.
  const offerRide = useDriverRideDetails(offer?.rideId).data;
  const offerFare = offer?.estimatedFare ?? offerRide?.fare;
  // Who is asking for the ride (name / photo / rating) so the driver knows
  // the passenger before accepting. Name is "Passenger" until the ride loads.
  const offerPassengerName =
    offerRide?.passengerName && offerRide.passengerName !== "Passenger"
      ? offerRide.passengerName
      : undefined;
  const offerPassengerPhoto = offerRide?.passengerPhoto;
  const offerPassengerInitials = offerRide?.passengerInitials ?? "P";
  const offerRating = offer?.riderRating ?? offerRide?.passengerRating;
  const offerPickup =
    offer?.pickupAddress ??
    (offerRide?.pickupAddress && offerRide.pickupAddress !== "—"
      ? offerRide.pickupAddress
      : undefined);
  const offerDropoff =
    offerRide?.dropoffAddress && offerRide.dropoffAddress !== "—"
      ? offerRide.dropoffAddress
      : undefined;
  // The backend gives up on a ride (no_drivers_found) or the rider cancels:
  // the offer can't be accepted any more.
  const offerClosed = [
    "no_drivers_found",
    "cancelled",
    "closed",
    "paid",
    "ride_completed",
  ].includes(offerRide?.status ?? "");
  // Which request screen to show (rider's offer / system price / lower grade),
  // from the offer, the ride and this driver's own vehicle.
  const { data: driverVehicle } = useDriverVehicle();
  const offerView = buildOfferView(offer, offerRide, {
    category: driverVehicle?.category,
    grade: assessment.grade,
    tier: assessment.tier,
  });
  // A ride already assigned to this driver (e.g. after a refresh).
  const active = useActiveDriverRide(isOnline);
  const activeRideId = active.data?.rideId;
  const openRide = (rideId?: string, offerData?: RideOffer) =>
    navigate(
      rideId
        ? `/driver/ride?rideId=${encodeURIComponent(rideId)}`
        : "/driver/ride",
      {
        state: rideId ? { rideId, offer: offerData } : undefined,
      },
    );

  // Drag-to-accept on the request card: accept the match, tell the backend we
  // are on our way, then open the ride screen already on the "heading to pickup" step.
  const acceptCurrentOffer = async () => {
    if (!offer) return;
    setOfferError(null);
    try {
      await acceptOffer.mutateAsync(offer.rideId);
      await goEnRoute.mutateAsync(offer.rideId);
      const o = {
        ...offer,
        estimatedFare: offerFare,
        pickupAddress: offerPickup,
      };
      clearOffer();
      navigate(`/driver/ride?rideId=${encodeURIComponent(o.rideId)}`, {
        state: { rideId: o.rideId, offer: o, accepted: true },
      });
    } catch (e: any) {
      setOfferError(
        e?.message ?? "Couldn't accept this ride. Please try again.",
      );
    }
  };
  const declineCurrentOffer = () => {
    if (!offer) return;
    declineOffer.mutate({ rideId: offer.rideId, reason: "Declined" });
    clearOffer();
  };
  // Counter-offer: PATCH /rides/:id/match/counter-offer (one per offer). While it
  // waits the countdown is paused; the rider accepts (ride.driver_assigned, handled
  // below) or rejects it, or the 60s runs out and the request closes.
  const counter = useCounterOffer();
  const withdrawCounter = useWithdrawCounter();
  const sendCounterOffer = async (amount: number) => {
    if (!offer) return;
    await counter.mutateAsync({ rideId: offer.rideId, counterPrice: amount });
  };
  const withdrawCounterOffer = async () => {
    if (!offer) return;
    await withdrawCounter.mutateAsync(offer.rideId);
  };
  // The rider accepted our counter: tell the backend we're on our way, open the ride.
  useEffect(() => {
    if (!assignedRideId || !offer || assignedRideId !== offer.rideId) return;
    (async () => {
      try {
        await goEnRoute.mutateAsync(offer.rideId);
      } catch {
        /* the ride screen can retry */
      }
      const o = {
        ...offer,
        estimatedFare: offerView.riderOffer ?? offerFare,
        pickupAddress: offerPickup,
      };
      clearOffer();
      navigate(`/driver/ride?rideId=${encodeURIComponent(o.rideId)}`, {
        state: { rideId: o.rideId, offer: o, accepted: true },
      });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignedRideId]);
  // A new request starts with a clean slate.
  useEffect(() => setOfferError(null), [offer?.rideId]);

  const handleOnline = () => {
    // Expired vehicle assessment: can't take new trips until re-assessed.
    if (
      assessmentLoaded &&
      assessment.fromApi &&
      assessment.status === "expired"
    ) {
      navigate("/driver/assessment-required");
      return;
    }
    if (!gpsCoords) {
      setAvailError(
        "Can't get your GPS location. Turn on Location (GPS) and allow it for this app, then try again.",
      );
      return;
    }
    setAvailError(null);
    goOnline.mutate(
      { lat: gpsCoords.latitude, lng: gpsCoords.longitude },
      { onError: (e: any) => setAvailError(e.message) },
    );
  };
  const handleOffline = () => {
    setAvailError(null);
    goOffline.mutate("I'm done for the day", {
      onError: (e: any) => setAvailError(e.message),
    });
  };

  // While online, push the driver's position to the backend every 10s.
  const coordsRef = useRef(gpsCoords);
  coordsRef.current = gpsCoords;
  useEffect(() => {
    if (!isOnline) return;
    const tick = () => {
      const c: any = coordsRef.current;
      if (!c) return;
      sendLocation.mutate({
        lat: c.latitude,
        lng: c.longitude,
        ...(typeof c.heading === "number"
          ? { heading: Math.round(c.heading) }
          : {}),
        ...(typeof c.speed === "number" ? { speed: c.speed } : {}),
      });
    };
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  // Register this device for push once per session (POST /notifications/device-token).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = await getFcmToken();
        if (!token || cancelled || token === getStoredFcmToken()) return;
        await registerToken.mutateAsync({ token, platform: "android" });
        storeFcmToken(token);
      } catch (e) {
        console.warn("[notifications] device token registration failed:", e);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="font-outfit relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white">
      {/* ========================= MAP ========================== */}
      <div className="relative flex-1 min-h-0">
        <RiderMap focus={focus} waiting={isOnline}>
          {searchOpen ? (
            <div className="absolute inset-x-0 top-0 z-40 px-4 pt-[calc(env(safe-area-inset-top,0px)+16px)]">
              <div className="flex items-center gap-2 py-1 pl-4 pr-1 bg-white rounded-full shadow-md">
                <AddressAutocompleteInput
                  value={searchText}
                  onChange={setSearchText}
                  onSelect={(r) => {
                    setSearchText(r.address);
                    setFocus({ lat: r.lat, lng: r.lng });
                  }}
                  biasLocation={
                    coords
                      ? { lat: coords.latitude, lng: coords.longitude }
                      : undefined
                  }
                  placeholder="Search a place or address"
                  className="flex-1"
                  inputClassName="w-full bg-transparent py-2 text-sm text-[#1F2937] outline-none"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#1F2937]"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          ) : (
            <TopBar onSearch={() => setSearchOpen(true)} />
          )}

          {!searchOpen && !isOnline && <VehicleReminder />}

          {/* Online status pill (top bar): blinking dot + tap to go offline */}
          {isOnline && !searchOpen && (
            <div className="absolute left-1/2 top-[calc(env(safe-area-inset-top,0px)+16px)] z-30 w-[calc(100%-112px)] max-w-[240px] -translate-x-1/2">
              <button
                type="button"
                onClick={handleOffline}
                disabled={goOffline.isPending}
                aria-label="Go offline"
                className="flex h-11 w-full items-center justify-between gap-2 rounded-full bg-white pl-4 pr-1.5 text-sm font-semibold text-[#1F2937] shadow-md transition active:scale-[0.98] disabled:opacity-60"
              >
                <span className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="sd-dot-ping absolute inset-0 rounded-full bg-[#12B76A]" />
                    <span className="sd-blink relative h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
                  </span>
                  Online
                </span>
                <span className="rounded-full bg-[#FDECEC] px-3 py-2 text-xs font-bold text-[#E53935]">
                  {goOffline.isPending ? "Going offline…" : "Go offline"}
                </span>
              </button>
              {availError && (
                <p className="mt-2 rounded-lg bg-white px-2 py-1 text-center text-xs font-semibold text-[#E53935] shadow">
                  {availError}
                </p>
              )}
            </div>
          )}
        </RiderMap>
      </div>

      {/* ========================= BOTTOM SHEET ========================== */}
      <CollapsibleSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        peek={
          !sheetOpen && (
            <p className="pb-1 text-center text-xs text-[#4B5768]">
              {isOnline
                ? connected
                  ? "You're online"
                  : "Connecting…"
                : "You're offline"}{" "}
              · tap to open
            </p>
          )
        }
      >
        {/* status */}
        <div className="flex items-center gap-3 pt-1 pb-3">
          <span className="relative flex w-3 h-3 shrink-0">
            {isOnline && connected && (
              <span className="sd-dot-ping absolute inset-0 rounded-full bg-[#12B76A]" />
            )}
            <span
              className={`relative h-3 w-3 rounded-full ${
                !isOnline
                  ? "bg-[#9AA5B8]"
                  : connected
                    ? "sd-blink bg-[#12B76A]"
                    : "sd-blink bg-[#F59E0B]"
              }`}
            />
          </span>
          <div className="min-w-0">
            <p className="text-base font-bold leading-tight text-[#1F2937]">
              {!isOnline
                ? "You're offline"
                : connected
                  ? "You're online"
                  : "Connecting…"}
            </p>
            <p className="text-xs text-[#6B7689]">
              {!isOnline
                ? "Go online to start receiving ride requests"
                : connected
                  ? "Finding ride requests near you…"
                  : "Reaching the ride network, hang on"}
            </p>
          </div>
        </div>

        {!isOnline && (
          <SlideToConfirm
            label="Drag to go Online"
            busyLabel="Going online…"
            tone="green"
            busy={goOnline.isPending}
            onConfirm={handleOnline}
          />
        )}

        {availError && !isOnline && (
          <p className="mt-2 text-center text-xs font-semibold text-[#E53935]">
            {availError}
          </p>
        )}

        {/* Today's earnings */}
        <button
          type="button"
          onClick={() => navigate("/driver/earnings")}
          className="mt-4 flex w-full items-center justify-between rounded-2xl bg-gradient-to-br from-[#7A4DB5] to-[#4B2A7B] px-4 py-3.5 text-left text-white shadow-md transition active:scale-[0.99]"
        >
          <div>
            <p className="text-xs font-medium text-white/75">
              Today's Earnings
            </p>
            <p className="mt-0.5 text-2xl font-extrabold tracking-tight">
              {todayEarnings}
            </p>
          </div>
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/15">
            <ChevronRight size={18} />
          </span>
        </button>

        {/* Drive score / rating */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <div className="rounded-2xl border border-[#EEF0F4] bg-[#FAFAFC] px-4 py-3">
            <p className="text-xs font-medium text-[#6B7689]">Drive score</p>
            <p className="mt-1 text-xl font-extrabold text-[#1F2937]">93%</p>
          </div>
          <div className="rounded-2xl border border-[#EEF0F4] bg-[#FAFAFC] px-4 py-3">
            <p className="text-xs font-medium text-[#6B7689]">Current Rating</p>
            <p className="mt-1 flex items-center gap-1 text-xl font-extrabold text-[#1F2937]">
              {ratingText}{" "}
              <Star size={17} className="fill-[#F4C542] text-[#F4C542]" />
            </p>
          </div>
        </div>

        {isOnline && activeRideId && (
          <button
            type="button"
            onClick={() => openRide(activeRideId)}
            className="mt-3 w-full rounded-2xl border border-[#6E43A3] py-2.5 text-sm font-semibold text-[#6E43A3]"
          >
            Continue current ride
          </button>
        )}
      </CollapsibleSheet>

      {/* ===================== RIDE REQUEST CARD ===================== */}
      <AnimatePresence>
        {offer && (
          <motion.div
            key={offer.rideId}
            {...backdropMotion}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-end bg-black/30"
          >
            <motion.div
              {...sheetMotion}
              exit={{ y: 100, opacity: 0 }}
              className="w-full px-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)]"
            >
              <RideRequestCard
                view={offerView}
                passengerName={offerPassengerName}
                passengerPhoto={offerPassengerPhoto}
                passengerInitials={offerPassengerInitials}
                rating={offerRating}
                etaLabel={`${offer.etaMin} min away`}
                pickupAddress={offerPickup}
                dropoffAddress={offerDropoff}
                secondsLeft={secondsLeft}
                unavailable={offerClosed}
                accepting={acceptOffer.isPending || goEnRoute.isPending}
                error={offerError}
                onAccept={acceptCurrentOffer}
                onDecline={declineCurrentOffer}
                onCounter={sendCounterOffer}
                onWithdrawCounter={withdrawCounterOffer}
                onModeChange={(m) => holdOffer(m === "sent")}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <DriverBottomNav
        active="home"
        onChange={(tab) => {
          if (tab === "rides") navigate("/driver/rides");
          if (tab === "earnings") navigate("/driver/earnings");
          if (tab === "account") navigate("/driver/account");
        }}
      />
    </div>
  );
}
