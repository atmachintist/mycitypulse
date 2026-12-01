// Vercel function: saves one "Request your city" submission to Supabase.
// Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY set on the Vercel project.
// Stores only the city, optional state, interface language and time. No IP, no email.
const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const clean = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function POST(request) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return json(503, { ok: false, error: "not_configured" });

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false });
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (body.website) return json(200, { ok: true });

  const city = clean(body.city, 80);
  const state = clean(body.state, 80);
  const lang = ["en", "hi", "gu"].includes(body.lang) ? body.lang : "en";
  if (city.length < 2) return json(400, { ok: false, error: "city_required" });

  const res = await fetch(`${url}/rest/v1/city_requests`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ city, state: state || null, lang }),
  });

  if (!res.ok) return json(502, { ok: false, error: "save_failed" });
  return json(201, { ok: true });
}
