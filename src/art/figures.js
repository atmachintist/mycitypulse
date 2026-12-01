// Reusable illustration parts. Each draws at its own origin: x=0 is the back,
// y=0 is the ground line, things face right. Callers place and mirror them.
import { C } from "./palette.js";

const wheel = (x, r, y = 0) =>
  `<circle cx="${x}" cy="${y - r}" r="${r}" fill="${C.ink}"/><circle cx="${x}" cy="${y - r}" r="${r * 0.42}" fill="${C.sandD}"/>`;

export function bus(body = C.green) {
  const w = 168;
  let win = "";
  for (let i = 0; i < 6; i++) win += `<rect x="${14 + i * 22}" y="-44" width="17" height="15" rx="2.5" fill="${C.glass}"/>`;
  return `<g class="veh">
    <ellipse cx="${w / 2}" cy="1" rx="${w / 2}" ry="3.5" fill="${C.ink}" opacity=".18"/>
    <rect x="0" y="-54" width="${w}" height="46" rx="9" fill="${body}"/>
    <rect x="0" y="-54" width="${w}" height="9" rx="6" fill="${C.leafL}" opacity=".55"/>
    <rect x="0" y="-22" width="${w}" height="5" fill="${C.cream}" opacity=".7"/>
    ${win}
    <rect x="148" y="-46" width="16" height="22" rx="3" fill="${C.glass}"/>
    <rect x="${w - 30}" y="-27" width="10" height="19" rx="2" fill="${C.greenD}"/>
    <rect x="${w - 4}" y="-16" width="4" height="5" rx="1" fill="${C.ochre}"/>
    ${wheel(34, 9, -1)}${wheel(132, 9, -1)}
  </g>`;
}

export function auto() {
  return `<g class="veh">
    <ellipse cx="30" cy="1" rx="30" ry="3" fill="${C.ink}" opacity=".18"/>
    <path d="M6 -10 V-34 Q8 -44 22 -45 H44 Q52 -44 54 -36 L58 -18 Q60 -10 54 -10 Z" fill="${C.ink}"/>
    <path d="M4 -10 V-26 H50 Q58 -24 60 -14 V-10 Z" fill="${C.green}"/>
    <path d="M30 -40 H44 Q50 -39 52 -32 L54 -26 H30 Z" fill="${C.glass}"/>
    <rect x="4" y="-30" width="26" height="4" fill="${C.ochre}"/>
    ${wheel(14, 7, -1)}${wheel(52, 7, -1)}
  </g>`;
}

export function car(body = C.blue) {
  return `<g class="veh">
    <ellipse cx="44" cy="1" rx="44" ry="3" fill="${C.ink}" opacity=".18"/>
    <path d="M2 -10 V-20 Q2 -26 10 -27 L24 -29 L34 -41 Q38 -44 46 -44 H62 Q68 -44 72 -38 L80 -28 Q88 -27 88 -19 V-10 Z" fill="${body}"/>
    <path d="M37 -29 L44 -39 H54 V-29 Z M58 -29 V-39 H63 Q66 -39 68 -36 L73 -29 Z" fill="${C.glass}"/>
    <rect x="80" y="-22" width="6" height="3" rx="1" fill="${C.cream}"/>
    ${wheel(20, 8, -1)}${wheel(68, 8, -1)}
  </g>`;
}

export function person({ top = C.terra, bottom = C.blueD, skin = "#b97f5a", hair = C.ink, h = 1, bag = null, stride = 0 } = {}) {
  const s = h;
  const legs = stride
    ? `<path d="M-2 ${-14 * s} L-5 0 M2 ${-14 * s} L5 0" stroke="${bottom}" stroke-width="${3.4 * s}" stroke-linecap="round"/>`
    : `<path d="M-1.6 ${-14 * s} V0 M1.6 ${-14 * s} V0" stroke="${bottom}" stroke-width="${3.4 * s}" stroke-linecap="round"/>`;
  const pack = bag ? `<rect x="${-7.5 * s}" y="${-27 * s}" width="${5 * s}" height="${9 * s}" rx="${1.5 * s}" fill="${bag}"/>` : "";
  return `<g class="who">${legs}
    <rect x="${-4.5 * s}" y="${-29 * s}" width="${9 * s}" height="${17 * s}" rx="${4 * s}" fill="${top}"/>
    ${pack}
    <circle cx="0" cy="${-33.5 * s}" r="${4.6 * s}" fill="${skin}"/>
    <path d="M${-4.8 * s} ${-34 * s} Q0 ${-41 * s} ${4.8 * s} ${-34.5 * s} Q2 ${-37 * s} ${-4.8 * s} ${-34 * s} Z" fill="${hair}"/>
  </g>`;
}

export function scooter(top = C.ochre) {
  return `<g class="veh">
    <ellipse cx="22" cy="1" rx="22" ry="2.5" fill="${C.ink}" opacity=".18"/>
    <path d="M6 -8 Q8 -18 20 -18 H30 L36 -30 H40 L36 -14 Q44 -12 42 -8 Z" fill="${C.terra}"/>
    ${wheel(8, 6, -1)}${wheel(38, 6, -1)}
    <g transform="translate(20 -14)">
      <path d="M-2 0 L6 -2 L8 8" stroke="${C.blueD}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <rect x="-5" y="-16" width="9" height="15" rx="4" fill="${top}"/>
      <path d="M2 -12 L14 -14" stroke="${top}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="0" cy="-20" r="5.2" fill="${C.ink}"/>
      <path d="M-5 -21 H4" stroke="${C.cream}" stroke-width="1.4"/>
    </g>
  </g>`;
}

export function bicycle(top = C.green) {
  return `<g class="veh">
    <circle cx="8" cy="-9" r="8.5" fill="none" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="40" cy="-9" r="8.5" fill="none" stroke="${C.ink}" stroke-width="2"/>
    <path d="M8 -9 L18 -24 L34 -24 L40 -9 M18 -24 L24 -9 L34 -24 M16 -28 H22 M34 -24 L33 -30 H38" stroke="${C.terraD}" stroke-width="2" fill="none" stroke-linejoin="round"/>
    <g transform="translate(20 -26)">
      <path d="M0 0 L8 7 L4 16" stroke="${C.blueD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <rect x="-3" y="-17" width="9" height="16" rx="4" fill="${top}" transform="rotate(14 1 -9)"/>
      <path d="M5 -12 L15 -5" stroke="${top}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="4" cy="-21" r="4.8" fill="#a8704d"/>
      <path d="M-1 -22 Q4 -29 9 -22 Z" fill="${C.ink}"/>
    </g>
  </g>`;
}

export function tree(x, y, r, tone = C.leaf, shade = C.green, cls = "tree") {
  const t = Math.max(4, r * 0.18);
  return `<g class="${cls}" style="transform-origin:${x}px ${y}px">
    <path d="M${x - t / 2} ${y} L${x - t / 3} ${y - r * 1.25} H${x + t / 3} L${x + t / 2} ${y} Z" fill="${C.wood}"/>
    <circle cx="${x}" cy="${y - r * 1.55}" r="${r}" fill="${shade}"/>
    <circle cx="${x - r * 0.55}" cy="${y - r * 1.25}" r="${r * 0.72}" fill="${shade}"/>
    <circle cx="${x + r * 0.6}" cy="${y - r * 1.3}" r="${r * 0.7}" fill="${shade}"/>
    <circle cx="${x - r * 0.18}" cy="${y - r * 1.72}" r="${r * 0.78}" fill="${tone}"/>
    <circle cx="${x - r * 0.62}" cy="${y - r * 1.36}" r="${r * 0.46}" fill="${tone}"/>
  </g>`;
}

export function fruitCart() {
  let fruit = "";
  const cols = [C.terra, C.ochre, C.leaf, C.terraL, C.green];
  for (let i = 0; i < 9; i++) fruit += `<circle cx="${8 + i * 6.2}" cy="${-30 - (i % 2) * 3}" r="3.6" fill="${cols[i % 5]}"/>`;
  return `<g class="tap stall">
    <path d="M30 -30 V-66" stroke="${C.inkL}" stroke-width="2"/>
    <path d="M2 -64 Q30 -82 58 -64 Z" fill="${C.terra}"/>
    <path d="M2 -64 Q16 -60 30 -64 Q44 -60 58 -64" fill="none" stroke="${C.cream}" stroke-width="2"/>
    <rect x="2" y="-30" width="60" height="16" rx="2" fill="${C.wood}"/>
    ${fruit}
    <circle cx="14" cy="-7" r="7" fill="none" stroke="${C.ink}" stroke-width="2.4"/>
    <circle cx="50" cy="-7" r="7" fill="none" stroke="${C.ink}" stroke-width="2.4"/>
    <g transform="translate(72 0)">${person({ top: C.blue, bottom: C.inkL, skin: "#9d6644", hair: C.ink })}</g>
  </g>`;
}

export function teaStall() {
  return `<g class="tap stall">
    <rect x="0" y="-40" width="50" height="40" rx="3" fill="${C.blueD}"/>
    <rect x="0" y="-40" width="50" height="6" fill="${C.blue}"/>
    <rect x="-4" y="-46" width="58" height="6" rx="2" fill="${C.sandD}"/>
    <path d="M14 -46 Q12 -50 14 -54 Q16 -58 14 -62 M22 -46 Q20 -51 22 -56 Q24 -60 22 -65" class="steam" stroke="${C.inkL}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".45"/>
    <rect x="10" y="-52" width="14" height="6" rx="2" fill="${C.inkL}"/>
    <rect x="34" y="-51" width="5" height="5" rx="1" fill="${C.cream}"/>
    <rect x="41" y="-51" width="5" height="5" rx="1" fill="${C.cream}"/>
    <g transform="translate(-14 0)">${person({ top: C.ochre, bottom: C.ink, skin: "#a86d47", hair: C.inkL })}</g>
    <g transform="translate(66 0)">${person({ top: C.cream, bottom: C.blueD, skin: "#c08a64", hair: C.ink, h: 0.95 })}</g>
  </g>`;
}

export function bench(x, y) {
  return `<g><rect x="${x}" y="${y - 12}" width="44" height="4" rx="1.5" fill="${C.wood}"/><rect x="${x}" y="${y - 20}" width="44" height="3" rx="1.5" fill="${C.wood}"/><path d="M${x + 5} ${y - 8} V${y} M${x + 39} ${y - 8} V${y}" stroke="${C.inkL}" stroke-width="2.4"/></g>`;
}

export function lamp(x, y, h = 70) {
  return `<g><path d="M${x} ${y} V${y - h} Q${x} ${y - h - 8} ${x + 10} ${y - h - 8}" stroke="${C.inkL}" stroke-width="3" fill="none"/><rect x="${x + 8}" y="${y - h - 10}" width="12" height="5" rx="2" fill="${C.inkL}"/><rect x="${x + 9}" y="${y - h - 5}" width="10" height="3" rx="1" fill="${C.ochre}" opacity=".8"/></g>`;
}
