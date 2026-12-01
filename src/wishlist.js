// "Help decide what comes next": a crowdsourced wishlist.
// Ideas live in the store (so they can be added, merged or dropped without a code change),
// each person keeps one doc of their picks, and counts are tallied live from all picks.
// The section only renders when a store is switched on at build time:
//   VITE_WISHLIST=artifact -> the preview page's own shared store
// Anything else hides it, so the page never offers votes that save nowhere.
const MODE = import.meta.env.VITE_WISHLIST || "off";

export const wishlistEnabled = MODE === "artifact";

export const wish = {
  status: "loading", // loading | ready | unavailable
  ideas: [], // {id, en, hi, gu, order}
  counts: {}, // ideaId -> number
  mine: new Set(),
  uid: null,
  saving: false,
};

let db = null;
let listeners = [];
const changed = () => listeners.forEach((fn) => fn());
export const onWishChange = (fn) => listeners.push(fn);

export async function startWishlist() {
  if (!wishlistEnabled) return;
  const timer = setTimeout(() => { if (wish.status === "loading") { wish.status = "unavailable"; changed(); } }, 10000);
  try {
    db = await window.claude?.use?.("db");
    const user = await window.claude?.use?.("user");
    wish.uid = user ? await user.id() : null;
    if (!db) throw new Error("no_db");
    db.collection("ideas").onSnapshot((snap) => {
      wish.ideas = snap.docs.filter((d) => d.exists).map((d) => ({ id: d.id, ...d.data() })).filter((i) => i.status !== "dropped");
      wish.status = "ready";
      clearTimeout(timer);
      changed();
    }, () => { wish.status = "unavailable"; clearTimeout(timer); changed(); });
    db.collection("votes").onSnapshot((snap) => {
      const counts = {};
      for (const d of snap.docs) {
        const picks = (d.exists && Array.isArray(d.data().picks)) ? d.data().picks : [];
        for (const p of picks) counts[p] = (counts[p] || 0) + 1;
        if (d.id === wish.uid && !wish.saving) wish.mine = new Set(picks);
      }
      wish.counts = counts;
      changed();
    });
  } catch {
    clearTimeout(timer);
    wish.status = "unavailable";
    changed();
  }
}

let queue = Promise.resolve();
export function toggleVote(id) {
  if (!db || !wish.uid) return Promise.reject(new Error("no_identity"));
  const had = wish.mine.has(id);
  had ? wish.mine.delete(id) : wish.mine.add(id);
  wish.counts[id] = Math.max(0, (wish.counts[id] || 0) + (had ? -1 : 1));
  changed();
  // one write at a time for this person's doc
  queue = queue.then(async () => {
    wish.saving = true;
    try {
      await db.collection("votes").doc(wish.uid).set({ picks: [...wish.mine], at: new Date().toISOString() });
    } finally {
      wish.saving = false;
    }
  });
  return queue.catch((e) => {
    had ? wish.mine.add(id) : wish.mine.delete(id);
    wish.counts[id] = Math.max(0, (wish.counts[id] || 0) + (had ? 1 : -1));
    changed();
    throw e;
  });
}

// Notes and ideas go into each person's own document, which only the page's owner and editors can read.
async function addToOwn(collection, item) {
  if (!db) db = await window.claude?.use?.("db");
  if (!wish.uid) { const user = await window.claude?.use?.("user"); wish.uid = user ? await user.id() : null; }
  if (!db || !wish.uid) throw new Error("no_db");
  const ref = db.collection(collection).doc(wish.uid);
  const snap = await ref.get();
  const items = (snap.exists && Array.isArray(snap.data().items)) ? snap.data().items.slice(-49) : [];
  await ref.set({ items: [...items, { ...item, at: new Date().toISOString() }] });
}

export async function suggestIdea(text, lang) {
  const clean = String(text || "").replace(/\s+/g, " ").trim().slice(0, 500);
  if (clean.length < 3) throw new Error("too_short");
  await addToOwn("suggestions", { text: clean, lang });
}

// One short note about a stop or station.
export async function saveStopNote({ city, place, text, lang }) {
  const clean = String(text || "").replace(/\s+/g, " ").trim().slice(0, 500);
  if (clean.length < 3) throw new Error("too_short");
  await addToOwn("stopNotes", { city, place: String(place).slice(0, 120), text: clean, lang });
}
