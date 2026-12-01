// The hero: one living street in an Indian city that is no city in particular.
// viewBox 1600 x 720. The left half stays low so the headline has open sky;
// towers rise on the right. Everything below y=440 is the street world.
import { C, rng } from "./palette.js";
import { bus, auto, car, person, scooter, bicycle, tree, fruitCart, teaStall, bench, lamp } from "./figures.js";

const W = 1600;
const BASE = 588; // sidewalk top, where buildings stand

function farSkyline() {
  const r = rng(11);
  let s = "";
  for (let x = -20; x < W + 40; ) {
    const w = 38 + r() * 56;
    const right = x > 820;
    const h = right ? 120 + r() * 210 : 40 + r() * 50;
    const tone = r() > 0.5 ? C.far : C.far2;
    s += `<rect x="${x.toFixed(0)}" y="${(560 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${tone}"/>`;
    if (r() > 0.55) s += `<rect x="${(x + w * 0.3).toFixed(0)}" y="${(552 - h).toFixed(0)}" width="12" height="8" rx="2" fill="${C.far2}"/>`;
    x += w + 4 + r() * 10;
  }
  return `<g class="far">${s}</g>`;
}

function building(x, w, h, fill, r) {
  const top = BASE - h;
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${fill}"/>`;
  s += `<rect x="${x + w * 0.8}" y="${top}" width="${w * 0.2}" height="${h}" fill="${C.ink}" opacity=".07"/>`;
  s += `<rect x="${x - 3}" y="${top - 5}" width="${w + 6}" height="6" fill="${C.ink}" opacity=".12"/>`;
  // rooftop water tank, the most honest detail of Indian roofs
  if (r() > 0.35) {
    const tx = x + 8 + r() * (w - 30);
    s += `<rect x="${tx}" y="${top - 19}" width="16" height="14" rx="3" fill="${C.inkL}"/><rect x="${tx + 2}" y="${top - 21}" width="12" height="3" rx="1.5" fill="${C.ink}"/>`;
  }
  const cols = Math.max(1, Math.floor((w - 12) / 20));
  const gap = (w - cols * 10) / (cols + 1);
  const rows = Math.max(1, Math.floor((h - 46) / 28));
  for (let j = 0; j < rows; j++) {
    const wy = top + 14 + j * 28;
    const balcony = r() > 0.62;
    for (let i = 0; i < cols; i++) {
      const wx = x + gap + i * (10 + gap);
      const lit = r();
      s += `<rect x="${wx.toFixed(1)}" y="${wy}" width="10" height="13" rx="1.5" fill="${lit > 0.82 ? C.ochre : lit > 0.4 ? C.glass : C.blueD}" opacity="${lit > 0.82 ? 0.75 : 0.85}"/>`;
    }
    if (balcony) {
      s += `<rect x="${x + 4}" y="${wy + 15}" width="${w - 8}" height="2.5" fill="${C.ink}" opacity=".25"/>`;
      for (let k = 0; k < 3; k++) if (r() > 0.4) s += `<circle cx="${(x + 10 + r() * (w - 20)).toFixed(1)}" cy="${wy + 12}" r="3.6" fill="${C.green}"/>`;
    }
  }
  return s;
}

function shopfront(x, w, r) {
  const y = BASE - 30;
  const stripe = r() > 0.5 ? C.terra : C.green;
  let sc = "";
  for (let i = 0; i < w; i += 10) sc += `<circle cx="${x + i + 5}" cy="${y + 10}" r="5" fill="${i % 20 ? C.cream : stripe}"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="10" fill="${stripe}"/>${sc}
    <rect x="${x + 6}" y="${y + 14}" width="${w - 12}" height="16" fill="${C.ink}" opacity=".55"/>`;
}

function midCity() {
  const r = rng(29);
  const fills = [C.sand, C.terraL, C.blueL, C.cream, C.sandD, C.leafL];
  let s = "";
  let x = -10;
  while (x < W + 20) {
    const zone = x < 740 ? 0 : x < 1080 ? 1 : 2;
    const w = zone === 0 ? 70 + r() * 50 : zone === 1 ? 80 + r() * 50 : 90 + r() * 60;
    const h = zone === 0 ? 66 + r() * 48 : zone === 1 ? 150 + r() * 90 : 230 + r() * 140;
    const f = fills[Math.floor(r() * fills.length)];
    s += building(Math.round(x), Math.round(w), Math.round(h), f, r);
    if (zone < 2 && r() > 0.25) s += shopfront(Math.round(x), Math.round(w), r);
    x += w + (r() > 0.7 ? 14 : 2);
  }
  return `<g class="mid">${s}</g>`;
}

function viaduct() {
  let p = "";
  for (let x = 80; x < W; x += 230) {
    p += `<rect x="${x}" y="456" width="24" height="${BASE - 456}" fill="#ddd2bf"/><rect x="${x + 16}" y="456" width="8" height="${BASE - 456}" fill="${C.ink}" opacity=".08"/><path d="M${x - 14} 456 H${x + 38} L${x + 26} 470 H${x - 2} Z" fill="#d4c8b3"/>`;
  }
  const coach = (cx) => {
    let w = "";
    for (let i = 0; i < 5; i++) w += `<rect x="${cx + 12 + i * 22}" y="${408}" width="15" height="12" rx="2.5" fill="#56708a"/>`;
    return `<rect x="${cx}" y="402" width="128" height="36" rx="6" fill="#f4f1ea"/>${w}<rect x="${cx}" y="424" width="128" height="5" fill="${C.blueD}"/><rect x="${cx}" y="431" width="128" height="3" fill="${C.terra}"/>`;
  };
  const train = `<g class="drive metro" style="--d:30s;--delay:-11s">
      ${coach(0)}${coach(132)}${coach(264)}
      <path d="M396 402 H412 Q438 404 440 438 H396 Z" fill="#f4f1ea"/><path d="M412 408 Q428 410 432 424 H412 Z" fill="#56708a"/><rect x="396" y="424" width="44" height="5" fill="${C.blueD}"/>
    </g>`;
  return `<g class="viaduct">${p}<rect x="0" y="440" width="${W}" height="16" fill="#e8e0d0"/><rect x="0" y="452" width="${W}" height="4" fill="${C.ink}" opacity=".1"/>
    <g class="track">${train}</g></g>`;
}

function wires() {
  let s = "";
  const poles = [40, 360, 680, 1000, 1320, 1640];
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1], m = (a + b) / 2;
    s += `<path d="M${a} 500 Q${m} 524 ${b} 500 M${a} 508 Q${m} 530 ${b} 508" stroke="${C.inkL}" stroke-width="1.2" fill="none" opacity=".45"/>`;
  }
  for (const p of poles) s += `<rect x="${p - 2}" y="494" width="4" height="${BASE - 494}" fill="${C.inkL}" opacity=".55"/>`;
  s += `<g class="birds">${[430, 446, 1090].map((x) => `<path d="M${x} 518 q3 -4 6 0 q3 -4 6 0" stroke="${C.ink}" stroke-width="1.6" fill="none"/>`).join("")}</g>`;
  return s;
}

function trees() {
  const spots = [
    [150, 52, C.leaf, C.green], [330, 44, C.leafL, C.leaf], [610, 50, C.leaf, C.greenD],
    [880, 58, C.leafL, C.green], [1150, 50, C.leaf, C.green], [1420, 56, C.leafL, C.leaf],
  ];
  return spots.map(([x, r, a, b]) => tree(x, BASE + 2, r * 0.62, a, b, "tree tap")).join("");
}

function street() {
  let dash = "";
  for (let x = 0; x < W; x += 64) dash += `<rect x="${x}" y="641" width="32" height="3" rx="1.5" fill="${C.cream}" opacity=".7"/>`;
  return `<rect x="0" y="${BASE}" width="${W}" height="16" fill="${C.walk}"/>
    <rect x="0" y="${BASE + 14}" width="${W}" height="3" fill="${C.ink}" opacity=".12"/>
    <rect x="0" y="604" width="${W}" height="76" fill="${C.road}"/>${dash}
    <rect x="0" y="678" width="${W}" height="4" fill="${C.sandD}"/>`;
}

function sidewalkLife() {
  const people = [
    [255, { top: C.blueD, bottom: C.ink, bag: C.terra, h: 0.9 }],
    [272, { top: C.terra, bottom: C.blueD, skin: "#c99572", h: 0.85, bag: C.ochre }],
    [520, { top: C.green, bottom: C.inkL, skin: "#9a6342" }],
    [790, { top: C.ochre, bottom: C.blueD, skin: "#b17a55", hair: C.inkL }],
    [1240, { top: C.cream, bottom: C.terraD, skin: "#8f5b3c", stride: 1 }],
    [1500, { top: C.blue, bottom: C.ink, skin: "#c08a64", h: 0.95, bag: C.green }],
  ];
  return `<g transform="translate(360 ${BASE + 12})">${fruitCart()}</g>
    <g transform="translate(980 ${BASE + 12})">${teaStall()}</g>
    ${people.map(([x, o]) => `<g transform="translate(${x} ${BASE + 12})">${person({ ...o, h: (o.h || 1) * 1.2 })}</g>`).join("")}`;
}

function traffic() {
  // lane 1 runs right to left, lane 2 left to right
  const left = (inner, d, delay) => `<g class="drive rev" style="--d:${d}s;--delay:${delay}s"><g transform="translate(0 640) scale(-1 1)">${inner}</g></g>`;
  const right = (inner, d, delay) => `<g class="drive" style="--d:${d}s;--delay:${delay}s"><g transform="translate(0 676)">${inner}</g></g>`;
  return `<g class="traffic">
    ${left(auto(), 17, -3)}${left(car(C.terraL), 21, -12)}${left(scooter(C.green), 14, -8)}
    ${right(bus(), 24, -6)}${right(scooter(C.blue), 15, -1)}${right(car(), 19, -14)}
  </g>`;
}

function park() {
  return `<rect x="0" y="682" width="${W}" height="38" fill="${C.leafL}"/>
    <rect x="0" y="694" width="${W}" height="16" fill="${C.walk}"/>
    <rect x="0" y="682" width="${W}" height="5" fill="${C.green}" opacity=".5"/>
    ${bench(560, 694)}${bench(1180, 694)}${lamp(700, 694, 64)}${lamp(1340, 694, 64)}
    <g class="drive" style="--d:34s;--delay:-20s"><g transform="translate(0 712)">${bicycle(C.terra)}</g></g>
    <g class="drive slow" style="--d:70s;--delay:-30s"><g transform="translate(0 714)">${person({ top: C.green, bottom: C.ink, skin: "#b07650", stride: 1 })}</g></g>
    <g class="drive rev slow" style="--d:80s;--delay:-50s"><g transform="translate(0 714) scale(-1 1)">${person({ top: C.terraL, bottom: C.blueD, skin: "#c99572", hair: C.inkL, stride: 1, h: 0.92 })}</g></g>
    ${tree(30, 720, 44, C.leaf, C.greenD, "tree tap edge")}${tree(1580, 720, 50, C.leaf, C.greenD, "tree tap edge")}`;
}

function skyLayer() {
  const cloud = (x, y, s) => `<path d="M${x} ${y} q${10 * s} ${-18 * s} ${30 * s} ${-12 * s} q${12 * s} ${-16 * s} ${32 * s} ${-4 * s} q${18 * s} ${-2 * s} ${18 * s} ${16 * s} Z" fill="${C.cloud}"/>`;
  return `<rect width="${W}" height="720" fill="${C.sky}"/>
    <circle cx="1210" cy="190" r="74" fill="${C.sun}" opacity=".75"/>
    <g class="cloud" style="--d:90s">${cloud(900, 150, 1.4)}${cloud(1380, 260, 1)}</g>
    <g class="kites">
      <g class="kite" style="transform-origin:1330px 120px"><path d="M1330 96 L1346 120 L1330 144 L1314 120 Z" fill="${C.terra}"/><path d="M1330 96 L1346 120 L1330 120 Z" fill="${C.ochre}"/><path d="M1330 144 q-8 30 -40 60 q-30 30 -70 60" stroke="${C.inkL}" stroke-width="1" fill="none" opacity=".5"/></g>
      <g class="kite k2" style="transform-origin:1470px 200px"><path d="M1470 186 L1480 200 L1470 214 L1460 200 Z" fill="${C.blueD}"/><path d="M1470 214 q6 24 -10 60" stroke="${C.inkL}" stroke-width="1" fill="none" opacity=".5"/></g>
    </g>`;
}

export function cityscape() {
  return `<svg class="scene" viewBox="0 0 ${W} 720" preserveAspectRatio="xMidYMax slice" role="img" aria-label="An illustrated city street with buses, a metro, cyclists, street vendors and people walking" focusable="false">
    ${skyLayer()}${farSkyline()}${midCity()}${wires()}${viaduct()}${trees()}${street()}${sidewalkLife()}${traffic()}${park()}
  </svg>`;
}
