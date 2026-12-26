import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import type { ReactNode } from "react";

import {
  usePassengerRide,
} from "../../../context/PassengerRideContext";

import {
  RideV2Provider,
  useRideV2,
} from "./RideV2Context";

import {
  RIDE_V2_BASE,
} from "./rideV2.config";

import BookRide from "./BookRide";
import ChooseCategory from "./ChooseCategory";
import ChooseVehicleKind from "./ChooseVehicleKind";
import SelectServiceTier from "./SelectServiceTier";
import ConfirmRide from "./ConfirmRide";
import MakeOffer from "./MakeOffer";
import OfferWaiting from "./OfferWaiting";
import DriverCounterOffer from "./DriverCounterOffer";
import NextDriver from "./NextDriver";
import SearchingDriver from "./SearchingDriver";
import DriverAssigned from "./DriverAssigned";
import DriverEnRoute from "./DriverEnRoute";
import DriverArrived from "./DriverArrived";
import VerifyRide from "./VerifyRide";
import EmergencyAlert from "./EmergencyAlert";
import PaymentMethod from "./PaymentMethod";
import ActiveTrip from "./ActiveTrip";
import TripCompleted from "./TripCompleted";
import RateDriver from "./RateDriver";
import { getStoredActiveRideId } from "../../../utils/passengerActiveRide";

/* =========================================================
   ACTIVE RIDE ID
========================================================= */

function useCurrentRideId() {
  const { ride } = usePassengerRide();
  const { booking } = useRideV2();

  let storedRideId: string | null = null;

  try {
    storedRideId = getStoredActiveRideId();
  } catch {
    // Storage may be unavailable.
  }

  return (
    booking.rideId ??
    ride.rideId ??
    storedRideId
  );
}

/* =========================================================
   PLANNING GUARD
========================================================= */

type PlanningRequirement =
  | "locations"
  | "kind"
  | "tier";

function RequirePlanning({
  children,
  requirement,
}: {
  children: ReactNode;
  requirement: PlanningRequirement;
}) {
  const { ride } = usePassengerRide();
  const { booking } = useRideV2();

  const rideId = useCurrentRideId();

  // An existing ride must be recovered before
  // another booking can be initiated.
  if (rideId) {
    return (
      <Navigate
        to={`${RIDE_V2_BASE}/searching`}
        replace
      />
    );
  }

  if (
    !ride.pickup?.coordinates ||
    !ride.destination?.coordinates
  ) {
    return (
      <Navigate
        to={`${RIDE_V2_BASE}/book`}
        replace
      />
    );
  }

  if (
    requirement !== "locations" &&
    (
      !booking.vehicleKindId ||
      !booking.vehicleKind
    )
  ) {
    return (
      <Navigate
        to={`${RIDE_V2_BASE}/vehicle-kind`}
        replace
      />
    );
  }

  if (
    requirement === "tier" &&
    !booking.tier
  ) {
    return (
      <Navigate
        to={`${RIDE_V2_BASE}/service-tier`}
        replace
      />
    );
  }

  return <>{children}</>;
}

/* =========================================================
   ACTIVE RIDE GUARD
========================================================= */

function RequireActiveRide({
  children,
}: {
  children: ReactNode;
}) {
  const rideId = useCurrentRideId();

  if (!rideId) {
    return (
      <Navigate
        to={`${RIDE_V2_BASE}/book`}
        replace
      />
    );
  }

  // The lifecycle hook retrieves the backend
  // ride and resolves the correct screen.
  return <>{children}</>;
}

/* =========================================================
   OFFER GUARD

   MakeOffer supports both:
   1. A new ride with a rider offer.
   2. Negotiation on an existing ride.
========================================================= */

function RequireOffer({
  children,
}: {
  children: ReactNode;
}) {
  const rideId = useCurrentRideId();

  if (rideId) {
    return <>{children}</>;
  }

  return (
    <RequirePlanning requirement="tier">
      {children}
    </RequirePlanning>
  );
}

/* =========================================================
   BOOKING ENTRY
========================================================= */

function BookingEntry() {
  const rideId = useCurrentRideId();

  if (rideId) {
    return (
      <Navigate
        to={`${RIDE_V2_BASE}/searching`}
        replace
      />
    );
  }

  return <BookRide />;
}

/* =========================================================
   GUARD HELPERS
========================================================= */

function planning(
  component: ReactNode,
  requirement: PlanningRequirement,
) {
  return (
    <RequirePlanning
      requirement={requirement}
    >
      {component}
    </RequirePlanning>
  );
}

function active(component: ReactNode) {
  return (
    <RequireActiveRide>
      {component}
    </RequireActiveRide>
  );
}

/* =========================================================
   ROUTES
========================================================= */

export default function RideV2Routes() {
  return (
    <RideV2Provider>
      <Routes>
        <Route
          index
          element={
            <Navigate to="book" replace />
          }
        />

        {/* PLANNING */}

        <Route
          path="book"
          element={<BookingEntry />}
        />

        <Route
          path="category"
          element={planning(
            <ChooseCategory />,
            "locations",
          )}
        />

        <Route
          path="vehicle-kind"
          element={planning(
            <ChooseVehicleKind />,
            "locations",
          )}
        />

        <Route
          path="service-tier"
          element={planning(
            <SelectServiceTier />,
            "kind",
          )}
        />

        <Route
          path="confirm"
          element={planning(
            <ConfirmRide />,
            "tier",
          )}
        />

        <Route
          path="payment-method"
          element={planning(
            <PaymentMethod />,
            "tier",
          )}
        />

        {/* NEGOTIATION */}

        <Route
          path="make-offer"
          element={
            <RequireOffer>
              <MakeOffer />
            </RequireOffer>
          }
        />

        <Route
          path="offer-waiting"
          element={active(
            <OfferWaiting />,
          )}
        />

        <Route
          path="counter-offer"
          element={active(
            <DriverCounterOffer />,
          )}
        />

        <Route
          path="next-driver"
          element={active(
            <NextDriver />,
          )}
        />

        <Route
          path="searching"
          element={active(
            <SearchingDriver />,
          )}
        />

        {/* DRIVER LIFECYCLE */}

        <Route
          path="driver-assigned"
          element={active(
            <DriverAssigned />,
          )}
        />

        <Route
          path="driver-en-route"
          element={active(
            <DriverEnRoute />,
          )}
        />

        <Route
          path="driver-arrived"
          element={active(
            <DriverArrived />,
          )}
        />

        <Route
          path="verify"
          element={active(
            <VerifyRide />,
          )}
        />

        {/* ACTIVE TRIP */}

        <Route
          path="active-trip"
          element={active(
            <ActiveTrip />,
          )}
        />

        <Route
          path="emergency"
          element={<EmergencyAlert />}
        />

        {/* POST TRIP */}

        <Route
          path="completed"
          element={active(
            <TripCompleted />,
          )}
        />

        <Route
          path="rate-driver"
          element={active(
            <RateDriver />,
          )}
        />

        <Route
          path="*"
          element={
            <Navigate
              to={`${RIDE_V2_BASE}/book`}
              replace
            />
          }
        />
      </Routes>
    </RideV2Provider>
  );
}

// import {
//   Navigate,
//   Route,
//   Routes,
// } from "react-router-dom";

// import type {
//   ReactNode,
// } from "react";

// import {
//   usePassengerRide,
// } from "../../../context/PassengerRideContext";

// import {
//   RideV2Provider,
//   useRideV2,
// } from "./RideV2Context";

// import {
//   RIDE_V2_BASE,
// } from "./rideV2.config";

// import BookRide from "./BookRide";
// import ChooseCategory from "./ChooseCategory";
// import ChooseVehicleKind from "./ChooseVehicleKind";
// import SelectServiceTier from "./SelectServiceTier";
// import ConfirmRide from "./ConfirmRide";
// import MakeOffer from "./MakeOffer";
// import OfferWaiting from "./OfferWaiting";
// import DriverCounterOffer from "./DriverCounterOffer";
// import NextDriver from "./NextDriver";
// import SearchingDriver from "./SearchingDriver";
// import DriverAssigned from "./DriverAssigned";
// import DriverEnRoute from "./DriverEnRoute";
// import DriverArrived from "./DriverArrived";
// import VerifyRide from "./VerifyRide";
// import EmergencyAlert from "./EmergencyAlert";
// import PaymentMethod from "./PaymentMethod";
// import ActiveTrip from "./ActiveTrip";
// import TripCompleted from "./TripCompleted";
// import RateDriver from "./RateDriver";

// type Requirement =
//   | "locations"
//   | "kind"
//   | "tier"
//   | "driver"
//   | "verified"
//   | "completed";

// function RequireBooking({
//   children,
//   requirement,
// }: {
//   children: ReactNode;
//   requirement: Requirement;
// }) {
//   const { ride } =
//     usePassengerRide();

//   const { booking } =
//     useRideV2();

//   if (
//     !ride.pickup?.coordinates ||
//     !ride.destination?.coordinates
//   ) {
//     return (
//       <Navigate
//         to={`${RIDE_V2_BASE}/book`}
//         replace
//       />
//     );
//   }

//   if (
//     requirement !== "locations" &&
//     !booking.vehicleKindId
//   ) {
//     return (
//       <Navigate
//         to={`${RIDE_V2_BASE}/vehicle-kind`}
//         replace
//       />
//     );
//   }

//   if (
//     requirement !== "locations" &&
//     requirement !== "kind" &&
//     !booking.tier
//   ) {
//     return (
//       <Navigate
//         to={`${RIDE_V2_BASE}/service-tier`}
//         replace
//       />
//     );
//   }

//   if (
//     (
//       requirement === "driver" ||
//       requirement === "verified" ||
//       requirement === "completed"
//     ) &&
//     !booking.driver
//   ) {
//     return (
//       <Navigate
//         to={`${RIDE_V2_BASE}/confirm`}
//         replace
//       />
//     );
//   }

//   if (
//     requirement === "verified" &&
//     booking.vehicleMatched !== true
//   ) {
//     return (
//       <Navigate
//         to={`${RIDE_V2_BASE}/verify`}
//         replace
//       />
//     );
//   }

//   if (
//     requirement === "completed" &&
//     booking.status !== "completed"
//   ) {
//     return (
//       <Navigate
//         to={`${RIDE_V2_BASE}/active-trip`}
//         replace
//       />
//     );
//   }

//   return <>{children}</>;
// }

// function guarded(
//   component: ReactNode,
//   requirement: Requirement,
// ) {
//   return (
//     <RequireBooking
//       requirement={requirement}
//     >
//       {component}
//     </RequireBooking>
//   );
// }

// export default function RideV2Routes() {
//   return (
//     <RideV2Provider>
//       <Routes>
//         <Route
//           index
//           element={
//             <Navigate to="book" replace />
//           }
//         />

//         <Route
//           path="book"
//           element={<BookRide />}
//         />

//         <Route
//           path="category"
//           element={guarded(
//             <ChooseCategory />,
//             "locations",
//           )}
//         />

//         <Route
//           path="vehicle-kind"
//           element={guarded(
//             <ChooseVehicleKind />,
//             "locations",
//           )}
//         />

//         <Route
//           path="service-tier"
//           element={guarded(
//             <SelectServiceTier />,
//             "kind",
//           )}
//         />

//         <Route
//           path="confirm"
//           element={guarded(
//             <ConfirmRide />,
//             "tier",
//           )}
//         />

//         <Route
//           path="make-offer"
//           element={guarded(
//             <MakeOffer />,
//             "tier",
//           )}
//         />

//         <Route
//           path="offer-waiting"
//           element={guarded(
//             <OfferWaiting />,
//             "tier",
//           )}
//         />

//         <Route
//           path="counter-offer"
//           element={guarded(
//             <DriverCounterOffer />,
//             "tier",
//           )}
//         />

//         <Route
//           path="next-driver"
//           element={guarded(
//             <NextDriver />,
//             "tier",
//           )}
//         />

//         <Route
//           path="searching"
//           element={guarded(
//             <SearchingDriver />,
//             "tier",
//           )}
//         />

//         <Route
//           path="driver-assigned"
//           element={guarded(
//             <DriverAssigned />,
//             "driver",
//           )}
//         />

//         <Route
//           path="driver-en-route"
//           element={guarded(
//             <DriverEnRoute />,
//             "driver",
//           )}
//         />

//         <Route
//           path="driver-arrived"
//           element={guarded(
//             <DriverArrived />,
//             "driver",
//           )}
//         />

//         <Route
//           path="verify"
//           element={guarded(
//             <VerifyRide />,
//             "driver",
//           )}
//         />

//         <Route
//           path="emergency"
//           element={<EmergencyAlert />}
//         />

//         <Route
//           path="payment-method"
//           element={guarded(
//             <PaymentMethod />,
//             "tier",
//           )}
//         />

//         <Route
//           path="active-trip"
//           element={guarded(
//             <ActiveTrip />,
//             "verified",
//           )}
//         />

//         <Route
//           path="completed"
//           element={guarded(
//             <TripCompleted />,
//             "completed",
//           )}
//         />

//         <Route
//           path="rate-driver"
//           element={guarded(
//             <RateDriver />,
//             "completed",
//           )}
//         />

//         <Route
//           path="*"
//           element={
//             <Navigate
//               to={`${RIDE_V2_BASE}/book`}
//               replace
//             />
//           }
//         />
//       </Routes>
//     </RideV2Provider>
//   );
// }