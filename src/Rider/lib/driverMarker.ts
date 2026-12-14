/**
 * Map markers for the driver app: a top-down car that rotates with the
 * driver's heading, and a purple "radar" that pulses and sweeps around it
 * while the driver is online and waiting for ride requests.
 *
 * They are plain HTML strings because they are drawn with the app's
 * HtmlMapOverlay (see components/map/GoogleMapView). The radar is a separate
 * marker with a CONSTANT html string on purpose: the overlay replaces its
 * innerHTML whenever the string changes, which would restart the CSS
 * animation every time the car turns.
 *
 * Both roots are position:absolute so the overlay's wrapper has no size and
 * never blocks map dragging, and pointer-events:none for the same reason.
 */

const CAR_W = 30;
const CAR_H = 66;

/** Anchor = the middle of the car, so the GPS point sits under the car's centre. */
export const DRIVER_CAR_ANCHOR: [number, number] = [CAR_W / 2, CAR_H / 2];

export function driverCarPinHtml(heading = 0): string {
  const h = Math.round(((heading % 360) + 360) % 360);
  return `
  <div style="position:absolute;left:0;top:0;width:${CAR_W}px;height:${CAR_H}px;z-index:3;pointer-events:none;
       transform:rotate(${h}deg);transform-origin:50% 50%;
       filter:drop-shadow(0 4px 5px rgba(40,20,70,0.45));">
    <svg viewBox="0 0 50 110" width="${CAR_W}" height="${CAR_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <!-- body -->
      <path d="M25 2C36 2 42 10 43 24L44 50C44.6 72 44 90 42 100C40 107 33 109 25 109C17 109 10 107 8 100C6 90 5.4 72 6 50L7 24C8 10 14 2 25 2Z"
            fill="#FFFFFF" stroke="#CFC6E0" stroke-width="1.2"/>
      <!-- side mirrors -->
      <ellipse cx="4.6" cy="39" rx="3" ry="2.2" fill="#FFFFFF" stroke="#CFC6E0" stroke-width="1"/>
      <ellipse cx="45.4" cy="39" rx="3" ry="2.2" fill="#FFFFFF" stroke="#CFC6E0" stroke-width="1"/>
      <!-- headlights -->
      <path d="M12 9.5C14 7 17 6 19.5 5.6L19 9.2C16.5 9.5 14 10.4 12 12Z" fill="#E6E1F0"/>
      <path d="M38 9.5C36 7 33 6 30.5 5.6L31 9.2C33.5 9.5 36 10.4 38 12Z" fill="#E6E1F0"/>
      <!-- bonnet crease -->
      <path d="M25 12V30" stroke="#E9E4F2" stroke-width="1.4" stroke-linecap="round"/>
      <!-- windscreen -->
      <path d="M11.5 38C17 32.5 33 32.5 38.5 38L36.6 55H13.4Z" fill="#1B1F2B"/>
      <!-- roof -->
      <rect x="13.4" y="55" width="23.2" height="18" rx="2.5" fill="#2A2F3E"/>
      <!-- rear window -->
      <path d="M13.4 73H36.6L38.4 86C32.5 90 17.5 90 11.6 86Z" fill="#1B1F2B"/>
      <!-- tail lights -->
      <path d="M10 99.5C12.5 101 16 102 19 102.2L19 99.4C16 99.2 13 98.5 10.6 97Z" fill="#E5484D"/>
      <path d="M40 99.5C37.5 101 34 102 31 102.2L31 99.4C34 99.2 37 98.5 39.4 97Z" fill="#E5484D"/>
    </svg>
  </div>`;
}

const RADAR = 300;

/** Anchor = the middle of the radar, which is also the middle of the car. */
export const DRIVER_RADAR_ANCHOR: [number, number] = [RADAR / 2, RADAR / 2];

/** Constant string on purpose — see the note at the top of this file. */
export const driverRadarHtml = `
  <div class="sd-radar" style="position:absolute;left:0;top:0;width:${RADAR}px;height:${RADAR}px;z-index:1;pointer-events:none;">
    <div class="sd-radar-outer"></div>
    <div class="sd-radar-inner"></div>
    <div class="sd-radar-ping"></div>
    <div class="sd-radar-ping sd-radar-ping-2"></div>
    <div class="sd-radar-sweep"></div>
  </div>
  <style>
    .sd-radar > div { position:absolute; border-radius:50%; }
    .sd-radar-outer { inset:0; background:radial-gradient(circle, rgba(110,67,163,.20) 0%, rgba(110,67,163,.09) 100%);
                      border:1px solid rgba(110,67,163,.28); animation:sd-radar-breathe 2.8s ease-in-out infinite; }
    .sd-radar-inner { inset:65px; background:rgba(110,67,163,.14); border:1px solid rgba(110,67,163,.30);
                      animation:sd-radar-breathe 2.8s ease-in-out infinite .5s; }
    .sd-radar-ping  { inset:0; border:2px solid rgba(110,67,163,.55); animation:sd-radar-ping 2.8s cubic-bezier(.1,.6,.3,1) infinite; opacity:0; }
    .sd-radar-ping-2{ animation-delay:1.4s; }
    .sd-radar-sweep { inset:0; background:conic-gradient(from 0deg, rgba(110,67,163,0) 0deg, rgba(110,67,163,0) 285deg,
                      rgba(110,67,163,.18) 330deg, rgba(110,67,163,.55) 360deg);
                      animation:sd-radar-spin 3.2s linear infinite; }
    @keyframes sd-radar-spin    { to { transform:rotate(360deg); } }
    @keyframes sd-radar-ping    { 0% { transform:scale(.18); opacity:.75; } 100% { transform:scale(1); opacity:0; } }
    @keyframes sd-radar-breathe { 0%,100% { opacity:1; } 50% { opacity:.55; } }
    @media (prefers-reduced-motion: reduce) { .sd-radar > div { animation:none !important; } .sd-radar-ping { display:none; } }
  </style>
`;
