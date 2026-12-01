// Where "Request your city" submissions are saved.
// The request card only appears when one of these is switched on at build time:
//   VITE_CITY_REQUESTS=api       -> POST /api/city-request (Vercel function -> Supabase)
//   VITE_CITY_REQUESTS=artifact  -> the preview page's own shared store
// Anything else hides the card, so the page never offers a form that saves nowhere.
const MODE = import.meta.env.VITE_CITY_REQUESTS || "off";

export const requestsEnabled = MODE === "api" || MODE === "artifact";

const clean = (s, max) => String(s || "").replace(/\s+/g, " ").trim().slice(0, max);

export async function submitRequest({ city, state, lang, website }) {
  const payload = { city: clean(city, 80), state: clean(state, 80), lang };
  if (!payload.city) throw new Error("city_required");

  if (MODE === "api") {
    const res = await fetch("/api/city-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, website }),
    });
    if (!res.ok) throw new Error("save_failed");
    return true;
  }

  if (MODE === "artifact") {
    const db = await window.claude?.use?.("db");
    if (!db) throw new Error("save_failed");
    await db.collection("requests").add({ ...payload, at: new Date().toISOString() });
    return true;
  }

  throw new Error("disabled");
}
