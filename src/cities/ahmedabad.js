// Ahmedabad's own illustration: pol houses with carved wooden balconies,
// a chabutro for the birds, a jaali-tree arch held faintly in the sky,
// kites, and the Sabarmati along the bottom edge.
import { ahmedabadTransit } from "./ahmedabad-transit.js";
import { C } from "../art/palette.js";

function jaaliArch() {
  const line = C.sandD;
  return `<g class="jaali" opacity=".55" fill="none" stroke="${line}" stroke-width="2.4" stroke-linecap="round">
    <path d="M44 306 V170 Q44 66 150 66 Q256 66 256 170 V306" stroke-width="3"/>
    <path d="M150 300 C148 250 152 216 150 184"/>
    <path d="M150 230 C120 214 96 220 84 196 C76 178 92 160 110 170"/>
    <path d="M150 214 C178 196 206 204 216 182 C224 164 206 148 190 160"/>
    <path d="M150 190 C130 160 104 150 96 124 C90 104 112 96 122 112"/>
    <path d="M150 186 C168 154 196 140 204 116 C210 98 188 92 180 108"/>
    <path d="M150 184 C146 150 156 120 150 94 C146 80 160 76 162 90"/>
    <path d="M84 196 C70 210 64 236 76 256 M216 182 C232 198 238 224 226 246"/>
    <path d="M110 170 C114 186 130 186 132 172 M190 160 C186 176 170 176 168 162"/>
  </g>`;
}

function polHouse(x, w, h, wall, trim, shutter) {
  const top = 334 - h;
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${wall}"/>
    <rect x="${x + w - 12}" y="${top}" width="12" height="${h}" fill="${C.ink}" opacity=".07"/>
    <path d="M${x - 6} ${top} H${x + w + 6} L${x + w} ${top + 10} H${x} Z" fill="${C.wood}"/>`;
  for (let i = 0; i < w; i += 9) s += `<circle cx="${x + 5 + i}" cy="${top + 14}" r="2.4" fill="${C.wood}" opacity=".6"/>`;
  const arch = (ax, ay, aw, ah) =>
    `<path d="M${ax} ${ay + ah} V${ay + aw / 2} A${aw / 2} ${aw / 2} 0 0 1 ${ax + aw} ${ay + aw / 2} V${ay + ah} Z" fill="${shutter}"/>
     <path d="M${ax + aw / 2} ${ay + 4} V${ay + ah}" stroke="${trim}" stroke-width="1.6"/>`;
  // upper floor windows
  const n = Math.max(2, Math.round(w / 40));
  const gw = (w - 16) / n;
  for (let i = 0; i < n; i++) s += arch(x + 8 + i * gw + gw * 0.18, top + 26, gw * 0.64, 36);
  // carved balcony on the middle floor, carried on wooden brackets
  const by = top + Math.round(h * 0.48);
  s += `<rect x="${x - 4}" y="${by}" width="${w + 8}" height="20" rx="2" fill="${C.wood}"/>`;
  for (let i = 0; i < w + 4; i += 12) s += `<rect x="${x + i}" y="${by + 4}" width="6" height="12" rx="3" fill="${trim}" opacity=".85"/>`;
  for (let i = 6; i < w; i += Math.max(30, w / 3)) s += `<path d="M${x + i} ${by + 20} l8 0 l-4 14 Z" fill="${C.wood}"/>`;
  // ground floor: door and a small otla step
  s += `<path d="M${x + w / 2 - 14} 334 V${334 - 34} A14 14 0 0 1 ${x + w / 2 + 14} ${334 - 34} V334 Z" fill="${C.wood}"/>
    <rect x="${x + w / 2 - 22}" y="330" width="44" height="6" fill="${C.sandD}"/>`;
  return s;
}

function chabutro() {
  let birds = "";
  [[-12, 0], [0, -4], [12, 1]].forEach(([dx, dy]) => (birds += `<ellipse cx="${120 + dx}" cy="${154 + dy}" rx="5.5" ry="3.6" fill="${C.inkL}"/><circle cx="${124 + dx}" cy="${151 + dy}" r="2.2" fill="${C.inkL}"/>`));
  return `<g class="chabutro">
    <rect x="96" y="314" width="48" height="20" fill="${C.cream}"/>
    <rect x="92" y="308" width="56" height="8" fill="${C.sandD}"/>
    <rect x="114" y="196" width="12" height="114" fill="${C.cream}"/>
    <rect x="114" y="196" width="4" height="114" fill="${C.ink}" opacity=".06"/>
    <rect x="96" y="186" width="48" height="10" fill="${C.wood}"/>
    <path d="M100 186 V170 H140 V186" fill="none" stroke="${C.wood}" stroke-width="3"/>
    <path d="M94 170 L120 146 L146 170 Z" fill="${C.terra}"/>
    <circle cx="120" cy="143" r="3" fill="${C.ochre}"/>
    <g class="birds">${birds}</g>
  </g>`;
}

export function ahmedabadArt() {
  return `<svg class="card-art" viewBox="0 0 600 380" preserveAspectRatio="xMidYMax slice" focusable="false" aria-hidden="true">
    <rect width="600" height="380" fill="#f3e5cc"/>
    <circle cx="486" cy="88" r="44" fill="${C.sun}" opacity=".8"/>
    ${jaaliArch()}
    <g class="kite" style="transform-origin:388px 74px"><path d="M388 50 L404 74 L388 98 L372 74 Z" fill="${C.terra}"/><path d="M372 74 L388 74 L388 98 Z" fill="${C.blueD}"/><path d="M388 98 q-14 40 -60 70" stroke="${C.inkL}" stroke-width="1" fill="none" opacity=".5"/></g>
    <g class="kite k2" style="transform-origin:300px 46px"><path d="M300 32 L310 46 L300 60 L290 46 Z" fill="${C.green}"/><path d="M300 60 q8 26 -6 52" stroke="${C.inkL}" stroke-width="1" fill="none" opacity=".5"/></g>
    ${polHouse(196, 126, 200, C.terraL, C.cream, C.blueD)}
    ${polHouse(322, 118, 232, C.sand, C.terraD, C.green)}
    ${polHouse(440, 150, 190, C.blueL, C.cream, C.terraD)}
    ${chabutro()}
    <rect x="0" y="334" width="600" height="12" fill="${C.walk}"/>
    <rect x="0" y="344" width="600" height="3" fill="${C.inkL}" opacity=".35"/>
    <rect x="0" y="347" width="600" height="33" fill="${C.blue}"/>
    <path d="M30 360 h40 M140 368 h56 M300 358 h40 M420 370 h60 M520 360 h40" stroke="${C.blueL}" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

export const ahmedabad = {
  slug: "ahmedabad",
  name: { en: "Ahmedabad", hi: "अहमदाबाद", gu: "અમદાવાદ" },
  state: { en: "Gujarat", hi: "गुजरात", gu: "ગુજરાત" },
  aliases: ["amdavad", "ahmadabad", "amdabad", "abad"],
  art: ahmedabadArt,
  // A live city page carries the transit finder and the "what comes next" wishlist.
  transit: ahmedabadTransit,
  transitPicks: ["Kohinoor Ranip", "Kalupur Metro Station", "Old High Court", "Anjali", "Iskcon Cross Road"],
  wishlist: true,
};
