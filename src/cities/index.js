// The city registry. Adding a city means adding one module here:
// its names, its state, search aliases and its own illustration.
// The homepage, search and routing all read from this list.
import { ahmedabad } from "./ahmedabad.js";
import { C } from "../art/palette.js";

export const CITIES = [ahmedabad];

export const bySlug = (slug) => CITIES.find((c) => c.slug === slug) || null;

const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();

export function searchCities(q) {
  const n = norm(q);
  if (!n) return [];
  return CITIES.filter((c) => {
    const keys = [...Object.values(c.name), ...c.aliases].map(norm);
    return keys.some((k) => k.startsWith(n) || (n.length > 2 && k.includes(n)));
  });
}

// The "your city" card: a city drawn as an outline, waiting to be filled in.
export function yourCityArt() {
  const outline = "M0 300 H40 V230 H78 V196 H104 V250 H140 V170 H170 V150 H196 V170 H226 V240 H262 V210 H300 V262 H332 V184 H350 V160 H384 V184 H404 V236 H444 V204 H478 V250 H512 V220 H548 V270 H600";
  return `<svg class="card-art" viewBox="0 0 600 380" preserveAspectRatio="xMidYMax slice" focusable="false" aria-hidden="true">
    <rect width="600" height="380" fill="#e6eeee"/>
    <circle cx="118" cy="96" r="40" fill="${C.sun}" opacity=".55"/>
    <path d="${outline} V334 H0 Z" fill="${C.cream}" opacity=".6"/>
    <path d="${outline}" fill="none" stroke="${C.blueD}" stroke-width="3" stroke-dasharray="9 8" stroke-linejoin="round" opacity=".7"/>
    <rect x="0" y="334" width="600" height="46" fill="${C.leafL}" opacity=".7"/>
    <path d="M0 352 H600" stroke="${C.cream}" stroke-width="3" stroke-dasharray="20 14"/>
    <g class="pin">
      <ellipse cx="300" cy="336" rx="26" ry="6" fill="${C.ink}" opacity=".15"/>
      <path d="M300 326 C276 290 256 268 256 240 A44 44 0 0 1 344 240 C344 268 324 290 300 326 Z" fill="${C.terra}"/>
      <circle cx="300" cy="240" r="24" fill="${C.cream}"/>
      <path d="M300 228 V252 M288 240 H312" stroke="${C.terra}" stroke-width="5" stroke-linecap="round"/>
    </g>
  </svg>`;
}
