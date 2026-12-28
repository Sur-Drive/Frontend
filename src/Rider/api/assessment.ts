import { driverFetch } from "./account";
import type { Capture } from "../lib/assessment";

/**
 * Driver vehicle-assessment calls (backend section "2. Assessment").
 * All of them use the driver login token through driverFetch.
 */

export type AssessmentApiStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "PASSED"
  | "FAILED"
  | "PHYSICAL_REQUIRED"
  | "REVIEW_REQUIRED"
  | "EXPIRED";

export interface AssessmentFailReason {
  reason: string;
  detail?: string;
}

/** GET /assessment/current */
export interface AssessmentRecord {
  id?: string;
  status?: AssessmentApiStatus | string;
  grade?: "A" | "B" | "C" | string;
  finalScore?: number;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  vehicleColour?: string;
  vehicleCategory?: string;
  vehicleKind?: string;
  vehicleSeats?: number;
  failReasons?: AssessmentFailReason[];
  photos?: { slot: string; url?: string }[];
  videos?: { slot: string; url?: string }[];
  /** end of the first-assessment window */
  deadline?: string;
  daysLeft?: number;
  submittedAt?: string;
  passedAt?: string;
  validUntil?: string;
  nextAssessmentAt?: string;
  physicalScheduledAt?: string;
  [key: string]: any;
}

export const assessmentKey = ["driver-assessment"] as const;

/** GET /assessment/current (creates a NOT_STARTED one if missing) */
export const getCurrentAssessment = () =>
  driverFetch(
    "/assessment/current",
    "GET",
    "Failed to load vehicle assessment",
  ) as Promise<AssessmentRecord>;

/** POST /assessment/consent { accepted: true } */
export const postAssessmentConsent = () =>
  driverFetch("/assessment/consent", "POST", "Couldn't start the assessment", {
    accepted: true,
  });

const fileName = (blob: Blob, base: string) => {
  const t = blob.type || "";
  const ext = t.includes("png")
    ? "png"
    : t.includes("webm")
      ? "webm"
      : t.includes("mp4")
        ? "mp4"
        : t.includes("quicktime")
          ? "mov"
          : t.startsWith("video")
            ? "mp4"
            : "jpg";
  return `${base}.${ext}`;
};

/** POST /assessment/id (multipart: idType, nin | documentNumber, frontPhoto, backPhoto?) */
export function submitAssessmentId(p: {
  idType: string;
  nin?: string;
  documentNumber?: string;
  frontPhoto: Blob;
  backPhoto?: Blob;
}) {
  const fd = new FormData();
  fd.append("idType", p.idType);
  if (p.nin) fd.append("nin", p.nin);
  if (p.documentNumber) fd.append("documentNumber", p.documentNumber);
  fd.append("frontPhoto", p.frontPhoto, fileName(p.frontPhoto, "id-front"));
  if (p.backPhoto)
    fd.append("backPhoto", p.backPhoto, fileName(p.backPhoto, "id-back"));
  return driverFetch("/assessment/id", "POST", "Couldn't save your ID", fd);
}

/** POST /assessment/face (multipart: selfie, livenessImages[]) */
export function submitAssessmentFace(p: {
  selfie: Blob;
  livenessImages: Blob[];
}) {
  const fd = new FormData();
  fd.append("selfie", p.selfie, fileName(p.selfie, "selfie"));
  p.livenessImages.forEach((b, i) =>
    fd.append("livenessImages", b, fileName(b, `liveness-${i + 1}`)),
  );
  return driverFetch(
    "/assessment/face",
    "POST",
    "Couldn't verify your face",
    fd,
  );
}

/** POST /assessment/vehicle */
export interface AssessmentVehicleBody {
  /** required by the backend (max 20 characters) even though the docs example omits it */
  plateNumber: string;
  make: string;
  model: string;
  year: number;
  colour: string;
  /** "sedan" | "suv" | "bus" */
  category: string;
  /** e.g. "mid_size_sedan" */
  kind: string;
  seats: number;
}
export const saveAssessmentVehicle = (body: AssessmentVehicleBody) =>
  driverFetch(
    "/assessment/vehicle",
    "POST",
    "Couldn't save the vehicle details",
    body,
  );

/** POST /assessment/photos (multipart: slot, photo). Uploading the same slot again replaces it. */
export function uploadAssessmentPhoto(slot: string, photo: Blob) {
  const fd = new FormData();
  fd.append("slot", slot);
  fd.append("photo", photo, fileName(photo, slot));
  return driverFetch(
    "/assessment/photos",
    "POST",
    `Couldn't upload the ${slot.replace(/_/g, " ")} photo`,
    fd,
  );
}

/** POST /assessment/videos (multipart: slot, durationSeconds, video). 5–30 seconds each. */
export function uploadAssessmentVideo(
  slot: string,
  video: Blob,
  durationSeconds: number,
) {
  const fd = new FormData();
  fd.append("slot", slot);
  fd.append("durationSeconds", String(Math.round(durationSeconds)));
  fd.append("video", video, fileName(video, slot));
  return driverFetch(
    "/assessment/videos",
    "POST",
    `Couldn't upload the ${slot.replace(/_/g, " ")} video`,
    fd,
  );
}

/** POST /assessment/declarations { declarations: [{ key, answer, detail? }] } */
export const submitAssessmentDeclarations = (
  declarations: { key: string; answer: boolean; detail?: string }[],
) =>
  driverFetch(
    "/assessment/declarations",
    "POST",
    "Couldn't save your declarations",
    { declarations },
  );

/** POST /assessment/submit — automatic checks then run on the server. */
export const submitAssessment = () =>
  driverFetch("/assessment/submit", "POST", "Couldn't submit the assessment");

/** POST /assessment/retake — only when the status is FAILED. */
export const retakeAssessment = () =>
  driverFetch("/assessment/retake", "POST", "Couldn't restart the assessment");

/** PATCH /assessment/physical/reschedule — only when the status is PHYSICAL_REQUIRED. */
export const reschedulePhysicalAssessment = (body: {
  proposedDate: string;
  reason?: string;
}) =>
  driverFetch(
    "/assessment/physical/reschedule",
    "PATCH",
    "Couldn't send your reschedule request",
    body,
  );

/** GET /vehicle-kinds?category=suv&requiresXl=true */
export const getVehicleKinds = (category?: string, requiresXl?: boolean) => {
  const q = new URLSearchParams();
  if (category) q.set("category", category);
  if (requiresXl) q.set("requiresXl", "true");
  const qs = q.toString();
  return driverFetch(
    `/vehicle-kinds${qs ? `?${qs}` : ""}`,
    "GET",
    "Failed to load vehicle kinds",
  );
};

/* ------------------------------------------------------------------ */
/*  Mapping the app's capture keys to the backend's slot names         */
/* ------------------------------------------------------------------ */

const PHOTO_SLOTS: Record<string, string> = {
  // The ID photo also goes to /assessment/id; saving it as the id_front slot
  // too makes sure the 32-slot check at submit is met.
  "id-document": "id_front",
  "plate-front": "plate_front",
  "plate-rear": "plate_rear",
  vin: "vin",
  odometer: "odometer",
  "doc-ownership": "ownership_doc",
  "doc-vehicle-licence": "vehicle_license",
  "doc-roadworthiness": "roadworthiness",
  "doc-drivers-licence-front": "drivers_license_front",
  "doc-drivers-licence-back": "drivers_license_back",
  "doc-insurance": "insurance",
  "safety-kit": "safety_kit",
  "interior-rear-belts": "interior_seat_belts",
};

const VIDEO_SLOTS: Record<string, string> = {
  "video-walk-around": "walk_around",
  "video-engine-start": "engine_start",
  "video-lights": "lights",
  "video-ac": "ac",
};

/**
 * Which backend slot a capture belongs to. Returns null for captures that go
 * somewhere else (ID and face have their own calls; damage photos go with
 * the damage report).
 */
export function slotForCapture(
  key: string,
  kind: Capture["kind"],
): { type: "photo" | "video"; slot: string } | null {
  if (kind === "video") {
    const slot = VIDEO_SLOTS[key];
    return slot ? { type: "video", slot } : null;
  }
  if (PHOTO_SLOTS[key]) return { type: "photo", slot: PHOTO_SLOTS[key] };
  if (key.startsWith("exterior-")) {
    const rest = key.slice("exterior-".length).replace(/-/g, "_");
    // tyres and windscreen have no "exterior_" prefix in the backend enum
    return {
      type: "photo",
      slot: /^(tyre_\d|windscreen)$/.test(rest) ? rest : `exterior_${rest}`,
    };
  }
  if (key.startsWith("interior-")) {
    return {
      type: "photo",
      slot: `interior_${key.slice("interior-".length).replace(/-/g, "_")}`,
    };
  }
  return null;
}
