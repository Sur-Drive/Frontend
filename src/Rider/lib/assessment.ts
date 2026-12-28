import type { DriverVehicle } from "../api/accountVehicle";
import type { AssessmentRecord } from "../api/assessment";

export interface AssessmentDetails {
  plateNumber: string;
  make: string;
  model: string;
  year: string;
  colour: string;
  category: string;
  kind: string;
  seats: string;
}

export interface AssessmentIdentity {
  mode: "nin" | "passport";
  number: string;
}

/**
 * Vehicle assessment model.
 *
 * - First assessment: the driver has 30 days from sign-up to complete it.
 * - After that the assessment is valid for 3 months, then must be repeated.
 * - Expired (or first window missed) => the driver can't go online.
 */

export type AssessmentStatus = "valid" | "due_soon" | "expired" | "none";

export const FIRST_ASSESSMENT_DAYS = 30;
export const DUE_SOON_DAYS = 14;
export const SESSION_MINUTES = 45;
export const SHOT_SECONDS = 120;

const DAY = 86_400_000;

export interface AssessmentView {
  status: AssessmentStatus;
  /** Whole days until expiry (negative once expired). */
  daysLeft: number;
  /** 0–1: how much of the window has been used (drives the progress bar). */
  used: number;
  grade?: string;
  tier?: string;
  assessedLabel?: string;
  expiresLabel?: string;
  expiresOn?: Date;
  /** True when the backend actually sent assessment data (safe to enforce). */
  fromApi: boolean;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "28 Nov 2026" (fixed abbreviations so every browser prints the same). */
export const formatDate = (d: Date) =>
  `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

const toDate = (v: unknown): Date | null => {
  if (typeof v !== "string" && typeof v !== "number") return null;
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
};

const addMonths = (d: Date, n: number) => {
  const r = new Date(d);
  r.setMonth(r.getMonth() + n);
  return r;
};

/** When the first-assessment window started, if the backend doesn't say. */
function firstWindowStart(raw: any): Date {
  const fromApi = toDate(
    raw?.firstAssessmentStartedAt ?? raw?.onboardedAt ?? raw?.createdAt,
  );
  if (fromApi) return fromApi;
  // Fallback: remember the first time this driver opened the screen.
  const KEY = "assessmentWindowStart";
  try {
    const saved = localStorage.getItem(KEY);
    const d = saved ? toDate(saved) : null;
    if (d) return d;
    const now = new Date();
    localStorage.setItem(KEY, now.toISOString());
    return now;
  } catch {
    return new Date();
  }
}

/**
 * Turns whatever GET /ride-drivers/vehicle returns into a single view model.
 * Reads `vehicle.assessment` (or `vehicleAssessment`); every field is optional.
 */
export function deriveAssessment(
  vehicle: DriverVehicle | undefined,
  now = new Date(),
): AssessmentView {
  const raw: any =
    (vehicle as any)?.assessment ?? (vehicle as any)?.vehicleAssessment;

  const assessedAt = toDate(raw?.assessedAt ?? raw?.lastAssessedAt);
  const expiresApi = toDate(raw?.expiresAt ?? raw?.validUntil);
  const passed =
    assessedAt &&
    !["failed", "rejected", "pending", "processing", "physical_required"].includes(
      String(raw?.status ?? "").toLowerCase(),
    );

  if (!passed) {
    const start = firstWindowStart(raw);
    const end = new Date(start.getTime() + FIRST_ASSESSMENT_DAYS * DAY);
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / DAY);
    return {
      status: daysLeft < 0 ? "expired" : "none",
      daysLeft,
      used: clamp01((now.getTime() - start.getTime()) / (FIRST_ASSESSMENT_DAYS * DAY)),
      assessedLabel: `Started ${formatDate(start)}`,
      expiresLabel: `${Math.max(daysLeft, 0)} days left`,
      expiresOn: end,
      fromApi: !!raw,
    };
  }

  const expires = expiresApi ?? addMonths(assessedAt!, 3);
  const total = Math.max(expires.getTime() - assessedAt!.getTime(), DAY);
  const daysLeft = Math.ceil((expires.getTime() - now.getTime()) / DAY);
  const status: AssessmentStatus =
    daysLeft < 0 ? "expired" : daysLeft <= DUE_SOON_DAYS ? "due_soon" : "valid";

  return {
    status,
    daysLeft,
    used: clamp01((now.getTime() - assessedAt!.getTime()) / total),
    grade: raw?.grade ?? raw?.overallGrade,
    tier: raw?.tier ?? raw?.category,
    assessedLabel: `Assessed ${formatDate(assessedAt!)}`,
    expiresOn: expires,
    fromApi: true,
    expiresLabel:
      status === "valid"
        ? `Valid until ${formatDate(expires)} · ${daysLeft} days`
        : status === "due_soon"
          ? `Expires ${formatDate(expires)} · ${daysLeft} days`
          : `Expired ${formatDate(expires)}`,
  };
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Dev-only preview: add ?assessment=valid|due|expired|none to the URL to see
 * each state without changing backend data.
 */
export function applyDevOverride(view: AssessmentView): AssessmentView {
  if (!import.meta.env.DEV || typeof window === "undefined") return view;
  const q = new URLSearchParams(window.location.search).get("assessment");
  const now = new Date();
  const d = (days: number) => new Date(now.getTime() + days * DAY);
  switch (q) {
    case "valid":
      return mk("valid", 86, 92, d(86), "A", "Comfort tier");
    case "due":
      return mk("due_soon", 14, 92, d(14), "A", "Comfort tier");
    case "expired":
      return mk("expired", -5, 92, d(-5), "A", "Comfort tier");
    case "none":
      return {
        status: "none",
        daysLeft: 22,
        used: 8 / 30,
        assessedLabel: `Started ${formatDate(d(-8))}`,
        expiresLabel: "22 days left",
        expiresOn: d(22),
        fromApi: true,
      };
    default:
      return view;
  }
}

function mk(
  status: AssessmentStatus,
  daysLeft: number,
  total: number,
  expires: Date,
  grade: string,
  tier: string,
): AssessmentView {
  const assessed = new Date(expires.getTime() - total * DAY);
  return {
    status,
    daysLeft,
    used: clamp01((total - daysLeft) / total),
    grade,
    tier,
    assessedLabel: `Assessed ${formatDate(assessed)}`,
    expiresOn: expires,
    fromApi: true,
    expiresLabel:
      status === "valid"
        ? `Valid until ${formatDate(expires)} · ${daysLeft} days`
        : status === "due_soon"
          ? `Expires ${formatDate(expires)} · ${daysLeft} days`
          : `Expired ${formatDate(expires)}`,
  };
}

/* ---------------------------------------------------------------- */
/*  Assessment session (what the driver has to capture)              */
/* ---------------------------------------------------------------- */

export interface ShotSpec {
  key: string;
  label: string;
}

export interface AssessmentSession {
  sessionId?: string;
  startedAt: number;
  endsAt: number;
  exteriorShots: ShotSpec[];
  interiorShots: ShotSpec[];
  safetyItems: string[];
  /** Code the driver reads aloud in the walk-around clip. */
  verifyCode: string;
}

export const DEFAULT_EXTERIOR: ShotSpec[] = [
  { key: "front", label: "Front" },
  { key: "back", label: "Back" },
  { key: "driver-side", label: "Driver side" },
  { key: "passenger-side", label: "Passenger side" },
  { key: "front-left", label: "Front-left corner" },
  { key: "front-right", label: "Front-right corner" },
  { key: "rear-left", label: "Rear-left corner" },
  { key: "rear-right", label: "Rear-right corner" },
  { key: "tyre-1", label: "Tyre 1 tread" },
  { key: "tyre-2", label: "Tyre 2 tread" },
  { key: "tyre-3", label: "Tyre 3 tread" },
  { key: "tyre-4", label: "Tyre 4 tread" },
  { key: "windscreen", label: "Windscreen" },
];

export const DEFAULT_INTERIOR: ShotSpec[] = [
  { key: "front-seats", label: "Front seats" },
  { key: "back-seats", label: "Back seats" },
  { key: "dashboard", label: "Dashboard" },
  { key: "front-footwell", label: "Front footwell" },
  { key: "rear-footwell", label: "Rear footwell" },
  { key: "boot", label: "Boot" },
  { key: "rear-belts", label: "Rear seat belts" },
];

export const DEFAULT_SAFETY = [
  "Fire extinguisher",
  "Warning triangle",
  "First-aid box",
];

export const VIDEO_CLIPS = [
  {
    key: "walk-around",
    title: "Walk-around",
    hint: "Front plate first. Read the code aloud.",
  },
  {
    key: "engine-start",
    title: "Engine start",
    hint: "Dashboard from cold start, warning lights clearing",
  },
  {
    key: "lights",
    title: "Lights",
    hint: "Headlights, then hazards, filmed from outside",
  },
  {
    key: "ac",
    title: "AC",
    hint: "A hand at the vent with the AC display showing",
  },
] as const;

export const VIDEO_MIN_SECONDS = 5;
export const VIDEO_MAX_SECONDS = 30;

export function localSession(): AssessmentSession {
  const startedAt = Date.now();
  return {
    startedAt,
    endsAt: startedAt + SESSION_MINUTES * 60_000,
    exteriorShots: DEFAULT_EXTERIOR,
    interiorShots: DEFAULT_INTERIOR,
    safetyItems: DEFAULT_SAFETY,
    verifyCode: String(Math.floor(1000 + Math.random() * 9000)),
  };
}

/* ---------------------------------------------------------------- */
/*  Captures                                                         */
/* ---------------------------------------------------------------- */

export interface Capture {
  kind: "photo" | "video";
  blob: Blob;
  takenAt: string;
  lat?: number;
  lng?: number;
  durationSec?: number;
  /** Walk-around checkpoints the driver tapped (front/right/rear/left). */
  marks?: string[];
}

export const clockTime = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export const mmss = (secs: number) => {
  const s = Math.max(0, Math.floor(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/* ---------------------------------------------------------------- */
/*  Declarations (Fit-for-Service check)                             */
/* ---------------------------------------------------------------- */

export interface Declaration {
  id: string;
  text: string;
  safetyCritical?: boolean;
}

export const DECLARATIONS_PER_PAGE = 4;

export const DEFAULT_DECLARATIONS: Declaration[] = [
  { id: "body", text: "No body damage (dents, scratches, cracks, rust, missing parts)" },
  { id: "interior", text: "No interior damage (torn or stained seats, broken trim, bad odour)" },
  { id: "mechanical", text: "No mechanical faults and no dashboard warning lights when running", safetyCritical: true },
  { id: "ac", text: "Air conditioning works and blows cold" },
  { id: "belts", text: "All seat belts are present and working, front and back", safetyCritical: true },
  { id: "doors", text: "All doors, locks and windows work from inside" },
  { id: "lights", text: "Headlights, brake lights, indicators and hazard lights all work", safetyCritical: true },
  { id: "tyres", text: "All 4 tyres have legal tread and no visible damage, and there is a usable spare", safetyCritical: true },
  { id: "windscreen", text: "Windscreen has no crack in the driver’s line of sight", safetyCritical: true },
  { id: "accident", text: "No accident since the last assessment (or since onboarding)" },
  { id: "modified", text: "The vehicle has not been modified" },
  { id: "clean", text: "The car is clean inside and out" },
];

export interface DeclarationAnswer {
  answer: "yes" | "no";
  note: string;
}

/* ---------------------------------------------------------------- */
/*  Damage map                                                       */
/* ---------------------------------------------------------------- */

/** x / y are percentages of the top-view drawing. */
export const DAMAGE_PANELS = [
  { key: "front", label: "Front bumper", x: 50, y: 8 },
  { key: "bonnet", label: "Bonnet", x: 50, y: 24 },
  { key: "left-door", label: "Left door", x: 22, y: 50 },
  { key: "right-door", label: "Right door", x: 78, y: 50 },
  { key: "rear", label: "Rear bumper", x: 50, y: 88 },
] as const;

export const DAMAGE_TYPES = ["Scratch", "Dent", "Crack", "Rust", "Missing part", "Stain or tear", "Other"];
export const DAMAGE_SEVERITIES = ["Minor", "Moderate", "Major"];

export interface DamageEntry {
  type: string;
  severity: string;
}

/* ---------------------------------------------------------------- */
/*  Assessment result                                                */
/* ---------------------------------------------------------------- */

export type ResultState = "processing" | "passed" | "failed" | "physical" | "approved";

export interface AssessmentResult {
  state: ResultState;
  grade?: string;
  tier?: string;
  expiresOn?: Date;
  reasons: { title: string; action?: string }[];
  physical?: { when?: string; where?: string; who?: string; reason?: string; confirmed?: boolean };
  /** Backend's processing stage 0–3 if it reports one. */
  stage?: number;
}

/** Reads the outcome from `vehicle.assessment` (all fields optional). */
export function parseAssessmentResult(vehicle: unknown): AssessmentResult {
  const raw: any = (vehicle as any)?.assessment ?? (vehicle as any)?.vehicleAssessment ?? {};
  const status = String(raw.status ?? "processing").toLowerCase();
  const exp = raw.expiresAt ?? raw.validUntil;
  const reasons = (raw.failureReasons ?? raw.reasons ?? []).map((r: any) =>
    typeof r === "string" ? { title: r } : { title: String(r.title ?? r.reason ?? ""), action: r.action ?? r.hint },
  );
  let state: ResultState = "processing";
  if (["physical_required", "physical"].includes(status)) state = "physical";
  else if (["failed", "rejected"].includes(status)) state = "failed";
  else if (["passed", "approved", "valid", "completed"].includes(status))
    state = raw.autoApproved || raw.firstAssessment ? "approved" : "passed";
  const p = raw.physicalAssessment ?? raw.physical;
  return {
    state,
    grade: raw.grade ?? raw.overallGrade,
    tier: raw.tier ?? raw.category,
    expiresOn: exp ? new Date(exp) : undefined,
    reasons,
    physical: p && {
      when: p.scheduledAt ? `${new Date(p.scheduledAt).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).replace(",", "").replace(" at", " ·")}` : p.when,
      where: p.location ?? p.where,
      who: p.assessor ?? p.who,
      reason: p.reason,
      confirmed: !!p.confirmed,
    },
    stage: typeof raw.stage === "number" ? raw.stage : undefined,
  };
}

/** Dev-only: ?result=processing|passed|failed|physical|approved */
export function applyResultOverride(r: AssessmentResult): AssessmentResult {
  if (!import.meta.env.DEV || typeof window === "undefined") return r;
  const q = new URLSearchParams(window.location.search).get("result");
  const exp = new Date(Date.now() + 90 * DAY);
  switch (q) {
    case "processing":
      return { ...r, state: "processing", reasons: [] };
    case "passed":
      return { state: "passed", grade: "A", tier: "Comfort tier", expiresOn: exp, reasons: [] };
    case "approved":
      return { state: "approved", grade: "A", tier: "Comfort tier", expiresOn: exp, reasons: [] };
    case "failed":
      return {
        state: "failed",
        reasons: [
          { title: "Insurance expired on 30 Nov 2026", action: "Capture a valid insurance document" },
          { title: "Face did not match your ID", action: "Retake the liveness check in good light" },
          { title: "Seat belt declared not working", action: "Safety-critical items must pass" },
        ],
      };
    case "physical":
      return {
        state: "physical",
        reasons: [],
        physical: {
          when: "Fri, 11 Dec 2026 · 10:00 AM",
          where: "SurDrive assessment centre. Address sent on confirmation",
          who: "Accredited assessor assigned by SurDrive",
          reason: "Raised by the onboarding review team after a vetting check.",
        },
      };
    default:
      return r;
  }
}

/* ---------------------------------------------------------------- */
/*  Push reminder copy (sent by the backend through FCM)             */
/* ---------------------------------------------------------------- */

export const REMINDERS = [
  { daysBefore: 14, title: "Vehicle assessment due in 14 days", body: "Start early so you never miss a trip. It takes one session." },
  { daysBefore: 7, title: "Vehicle assessment due in 7 days", body: "Re-assess now to keep going online." },
  { daysBefore: 1, title: "Vehicle assessment due tomorrow", body: "After tomorrow you can’t go online until you pass." },
] as const;

/* ---------------------------------------------------------------- */
/*  From GET /assessment/current                                     */
/* ---------------------------------------------------------------- */

const upper = (v: unknown) => String(v ?? "").toUpperCase();

/**
 * Turns the backend's assessment record into the view the account and home
 * screens use.
 *  - PASSED (valid for 90 days) -> valid / due_soon / expired from validUntil
 *  - EXPIRED                    -> expired
 *  - anything else              -> the first-assessment window (deadline / daysLeft)
 */
export function assessmentFromApi(raw: AssessmentRecord | undefined, now = new Date()): AssessmentView {
  if (!raw) return deriveAssessment(undefined, now);
  const status = upper(raw.status);
  const validUntil = toDate(raw.validUntil);

  if ((status === "PASSED" || status === "EXPIRED") && validUntil) {
    const passedAt = toDate(raw.passedAt) ?? new Date(validUntil.getTime() - 90 * DAY);
    const total = Math.max(validUntil.getTime() - passedAt.getTime(), DAY);
    const daysLeft = Math.ceil((validUntil.getTime() - now.getTime()) / DAY);
    const view: AssessmentStatus =
      status === "EXPIRED" || daysLeft < 0 ? "expired" : daysLeft <= DUE_SOON_DAYS ? "due_soon" : "valid";
    return {
      status: view,
      daysLeft,
      used: clamp01((now.getTime() - passedAt.getTime()) / total),
      grade: raw.grade,
      assessedLabel: `Assessed ${formatDate(passedAt)}`,
      expiresOn: validUntil,
      fromApi: true,
      expiresLabel:
        view === "valid"
          ? `Valid until ${formatDate(validUntil)} · ${daysLeft} days`
          : view === "due_soon"
            ? `Expires ${formatDate(validUntil)} · ${daysLeft} days`
            : `Expired ${formatDate(validUntil)}`,
    };
  }

  // Not passed yet: the driver is inside the first-assessment window.
  const deadline = toDate(raw.deadline);
  const daysLeft =
    typeof raw.daysLeft === "number"
      ? raw.daysLeft
      : deadline
        ? Math.ceil((deadline.getTime() - now.getTime()) / DAY)
        : FIRST_ASSESSMENT_DAYS;
  const start = deadline ? new Date(deadline.getTime() - FIRST_ASSESSMENT_DAYS * DAY) : now;
  return {
    status: daysLeft < 0 ? "expired" : "none",
    daysLeft,
    used: clamp01(1 - daysLeft / FIRST_ASSESSMENT_DAYS),
    assessedLabel: `Started ${formatDate(start)}`,
    expiresLabel: `${Math.max(daysLeft, 0)} days left`,
    expiresOn: deadline ?? undefined,
    fromApi: true,
  };
}

/** The outcome screen's data, from the backend's assessment status. */
export function resultFromApi(raw: AssessmentRecord | undefined): AssessmentResult {
  const status = upper(raw?.status);
  const base = {
    grade: raw?.grade,
    expiresOn: toDate(raw?.validUntil) ?? undefined,
    reasons: [] as AssessmentResult["reasons"],
  };
  if (status === "PASSED") return { ...base, state: "passed" };
  if (status === "FAILED") {
    return {
      ...base,
      state: "failed",
      reasons: (raw?.failReasons ?? []).map((r) => ({ title: r.reason, action: r.detail })),
    };
  }
  if (status === "PHYSICAL_REQUIRED") {
    const at = toDate(raw?.physicalScheduledAt);
    return {
      ...base,
      state: "physical",
      physical: {
        when: at
          ? `${at
              .toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true })
              .replace(",", "")
              .replace(" at", " ·")}`
          : undefined,
        reason: raw?.failReasons?.[0]?.detail ?? raw?.failReasons?.[0]?.reason,
      },
    };
  }
  // SUBMITTED, IN_PROGRESS, REVIEW_REQUIRED, NOT_STARTED: still being checked.
  return { ...base, state: "processing" };
}
