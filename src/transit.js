// A small stop finder over a city's public transit lists.
// It only knows what the city's data file lists: which services and routes call at a place,
// and the places either side of it. It never guesses distances or routes it wasn't given.

export const norm = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/[.'’]/g, "").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();

export const BUS = ["brts", "amts"];

// One entry per place name. A metro station and a BRTS stop share an entry only when
// their names match exactly, or the data file links them on the word of its source.
export function buildIndex(data) {
  const places = new Map();
  const keyFor = (name) => {
    const n = norm(name);
    return data.same?.[n] || n;
  };
  const place = (name) => {
    const k = keyFor(name);
    if (!places.has(k)) places.set(k, { key: k, name, names: new Set(), metro: [], brts: [], amts: [] });
    const p = places.get(k);
    p.names.add(name);
    return p;
  };
  for (const line of data.metro?.lines || []) {
    line.stations.forEach((s, i) => place(s).metro.push({ line, i }));
  }
  for (const svc of BUS) {
    for (const route of data[svc]?.routes || []) {
      route.stops.forEach((s, i) => {
        const p = place(s);
        if (!p[svc].some((b) => b.route === route)) p[svc].push({ route, i });
      });
    }
  }
  const linked = new Set((data.brtsLink || []).map(norm));
  const aka = new Map(Object.entries(data.aka || {}).map(([k, v]) => [keyFor(k), v]));
  for (const p of places.values()) {
    p.search = [...p.names, ...(aka.get(p.key) || [])].map(norm);
    p.brtsLink = p.metro.length > 0 && linked.has(p.key);
  }
  return { data, places };
}

export function findPlaces(index, q, limit = 8) {
  const n = norm(q);
  if (!n) return [];
  const scored = [];
  for (const p of index.places.values()) {
    let best = 9;
    for (const s of p.search) {
      if (s === n) best = Math.min(best, 0);
      else if (s.startsWith(n)) best = Math.min(best, 1);
      else if (s.split(" ").some((w) => w.startsWith(n))) best = Math.min(best, 2);
      else if (n.length > 2 && s.includes(n)) best = Math.min(best, 3);
    }
    if (best < 9) scored.push([best, p]);
  }
  // Equal matches: busier places first (Metro, then more routes), then by name.
  const weight = (p) => p.metro.length * 100 + p.brts.length * 10 + p.amts.length;
  return scored.sort((a, b) => a[0] - b[0] || weight(b[1]) - weight(a[1]) || a[1].name.localeCompare(b[1].name))
    .slice(0, limit).map((x) => x[1]);
}

const near = (list, i, loop = false) => loop
  ? { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] }
  : { prev: list[i - 1] || null, next: list[i + 1] || null };

export function placeDetail(index, key) {
  const p = index.places.get(key);
  if (!p) return null;
  return {
    place: p,
    metro: p.metro.map(({ line, i }) => ({ line, ...near(line.stations, i) })),
    brts: p.brts.map(({ route, i }) => ({ route, ...near(route.stops, i, route.loop) })),
    amts: p.amts.map(({ route, i }) => ({ route, ...near(route.stops, i, route.loop) })),
  };
}
