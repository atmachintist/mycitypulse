import "./styles.css";
import { LANGS, t } from "./i18n.js";
import { CITIES, bySlug, searchCities, yourCityArt } from "./cities/index.js";
import { cityscape } from "./art/cityscape.js";
import { requestsEnabled, submitRequest } from "./requests.js";
import { wish, wishlistEnabled, startWishlist, onWishChange, toggleVote, suggestIdea, saveStopNote } from "./wishlist.js";
import { buildIndex, findPlaces, placeDetail, norm } from "./transit.js";

const HASH = import.meta.env.VITE_ROUTER === "hash";
const app = document.getElementById("app");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

const state = {
  lang: LANGS.some((l) => l.code === store.get("mcp_lang")) ? store.get("mcp_lang") : "en",
  req: { open: false, city: "", state: "", status: "idle", saved: "" },
  idea: { text: "", status: "idle" },
  voteError: false,
  stop: { key: null, q: "" },
  note: { text: "", status: "idle", key: null },
};
const indexes = new Map();
const transitIndex = (c) => { if (!c.transit) return null; if (!indexes.has(c.slug)) indexes.set(c.slug, buildIndex(c.transit)); return indexes.get(c.slug); };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tr = (k, v) => esc(t(state.lang, k, v));
const cityName = (c) => c.name[state.lang] || c.name.en;
const cityState = (c) => c.state[state.lang] || c.state.en;
const hrefFor = (slug) => (HASH ? (slug ? `#${slug}` : "#") : `/${slug || ""}`);

const sceneSVG = cityscape();

/* ---------- routing ---------- */
function currentCity() {
  const slug = HASH ? location.hash.replace(/^#/, "") : location.pathname.replace(/^\/+|\/+$/g, "");
  return bySlug(slug.toLowerCase());
}

function go(slug) {
  const swap = () => {
    if (HASH) {
      if (slug) location.hash = slug;
      else {
        try { history.pushState(null, "", location.pathname + location.search); } catch { location.hash = ""; }
      }
    } else history.pushState(null, "", hrefFor(slug));
    render();
    window.scrollTo(0, 0);
  };
  if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(swap);
  else swap();
}

addEventListener("popstate", () => render());
addEventListener("hashchange", () => render());

/* ---------- pieces ---------- */
const mark = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="6" fill="#c4623e"/><path d="M6.5 16a9.5 9.5 0 0 1 19 0" fill="none" stroke="#c4623e" stroke-width="2.6" stroke-linecap="round"/><path d="M2 16a14 14 0 0 1 28 0" fill="none" stroke="#5d7e4c" stroke-width="2.6" stroke-linecap="round" opacity=".7"/></svg>`;

function nav(onCity) {
  const langs = LANGS.map((l) => `<button type="button" class="lang-btn" data-lang="${l.code}" lang="${l.code}" aria-pressed="${l.code === state.lang}" title="${esc(l.label)}">${esc(l.short)}</button>`).join("");
  return `<header class="nav band">
    <a class="wordmark" href="${hrefFor("")}" data-go="" aria-label="${tr("nav.home")}">${mark}<span>MyCityPulse</span></a>
    <nav class="nav-links" aria-label="Main">
      <button type="button" class="link" data-act="explore">${tr("nav.explore")}</button>
      ${requestsEnabled ? `<button type="button" class="link" data-act="request">${tr("nav.request")}</button>` : ""}
    </nav>
    <div class="langs" role="group" aria-label="${tr("nav.language")}">${langs}</div>
  </header>`;
}

function search() {
  return `<form class="search" role="search" autocomplete="off" novalidate>
    <label class="sr" for="city-q">${tr("search.label")}</label>
    <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
    <input id="city-q" type="search" role="combobox" aria-expanded="false" aria-controls="city-list" aria-autocomplete="list" placeholder="${tr("search.placeholder")}" enterkeyhint="go" spellcheck="false">
    <button type="submit" class="search-go" aria-label="${tr("search.label")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <ul id="city-list" class="suggest" role="listbox" hidden></ul>
  </form>`;
}

function cityCard(c) {
  return `<a class="card city" href="${hrefFor(c.slug)}" data-go="${c.slug}" aria-label="${tr("card.open", { city: cityName(c) })}">
    <div class="art" style="view-transition-name:art-${c.slug}">${c.art()}</div>
    <div class="card-foot">
      <div><h3>${esc(cityName(c))}</h3><p>${esc(cityState(c))}</p></div>
      <span class="arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
    </div>
  </a>`;
}

function requestCard() {
  const r = state.req;
  let panel = "";
  if (r.status === "done") {
    panel = `<div class="req-done" role="status"><p>${tr("form.thanks", { city: r.saved })}</p>
      <button type="button" class="btn ghost" data-act="again">${tr("form.another")}</button></div>`;
  } else {
    const msg = r.status === "error" ? tr("form.error") : r.status === "invalid" ? tr("form.cityRequired") : "";
    const known = searchCities(r.city).find((c) => Object.values(c.name).concat(c.aliases).some((n) => n.toLowerCase() === r.city.trim().toLowerCase()));
    panel = `<form class="req-form" novalidate>
      <h4>${tr("form.title")}</h4>
      <div class="fields">
        <label for="req-city"><span>${tr("form.city")}</span><input id="req-city" name="city" required maxlength="80" value="${esc(r.city)}" autocomplete="address-level2"></label>
        <label for="req-state"><span>${tr("form.state")}</span><input id="req-state" name="state" maxlength="80" value="${esc(r.state)}" autocomplete="address-level1"></label>
        <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      </div>
      ${known ? `<p class="req-known">${tr("form.supported", { city: cityName(known) })} <a href="${hrefFor(known.slug)}" data-go="${known.slug}">${tr("form.openIt", { city: cityName(known) })}</a></p>` : ""}
      <p class="req-msg" role="alert">${msg}</p>
      <div class="req-actions">
        <button type="submit" class="btn" ${r.status === "sending" ? "disabled" : ""}>${r.status === "sending" ? tr("form.sending") : tr("form.submit")}</button>
        <button type="button" class="btn ghost" data-act="close">${tr("form.close")}</button>
      </div>
    </form>`;
  }
  return `<article class="card req ${r.open ? "open" : ""}" id="request">
    <button type="button" class="req-hit" data-act="toggle" aria-expanded="${r.open}" aria-controls="req-panel">
      <div class="art">${yourCityArt()}</div>
      <div class="card-foot">
        <div><h3>${tr("card.yourCity")}</h3><p>${tr("card.request")}</p></div>
        <span class="arrow plus" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></span>
      </div>
    </button>
    <div class="req-panel" id="req-panel" ${r.open ? "" : "hidden"}>${panel}</div>
  </article>`;
}

function wishRows() {
  if (wish.status === "loading") return `<p class="wish-wait" role="status">${tr("wish.loading")}</p>`;
  const ideas = [...wish.ideas].sort((a, b) => (wish.counts[b.id] || 0) - (wish.counts[a.id] || 0) || (a.order ?? 99) - (b.order ?? 99));
  const max = Math.max(1, ...ideas.map((i) => wish.counts[i.id] || 0));
  return `<ol class="wish-list">${ideas.map((i) => {
    const n = wish.counts[i.id] || 0;
    const on = wish.mine.has(i.id);
    const label = i[state.lang] || i.en || "";
    return `<li><button type="button" class="wish-row" data-vote="${esc(i.id)}" aria-pressed="${on}">
      <span class="wish-bar" style="width:${Math.round((n / max) * 100)}%"></span>
      <span class="wish-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${on ? "M5 12.5l4.5 4.5L19 7.5" : "M12 6v12M6 12h12"}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <span class="wish-name">${esc(label)}</span>
      <span class="wish-n">${n === 1 ? tr("wish.votes1") : tr("wish.votesN", { n })}</span>
    </button></li>`;
  }).join("")}</ol>
  ${state.voteError ? `<p class="req-msg" role="alert">${tr("wish.error")}</p>` : ""}`;
}

function ideaBox() {
  const d = state.idea;
  if (d.status === "done") return `<div class="idea-box"><p class="idea-done" role="status">${tr("wish.thanks")}</p><button type="button" class="btn ghost" data-act="idea-again">${tr("wish.another")}</button></div>`;
  const msg = d.status === "error" ? tr("form.error") : d.status === "short" ? tr("wish.short") : "";
  return `<form class="idea-box idea-form" novalidate>
    <label for="idea-text"><span>${tr("wish.other")}</span></label>
    <textarea id="idea-text" name="idea" rows="4" maxlength="500" placeholder="${tr("wish.placeholder")}">${esc(d.text)}</textarea>
    <p class="req-msg" role="alert">${msg}</p>
    <button type="submit" class="btn" ${d.status === "sending" ? "disabled" : ""}>${d.status === "sending" ? tr("wish.sending") : tr("wish.send")}</button>
  </form>`;
}

function wishlist() {
  if (!wishlistEnabled || wish.status === "unavailable") return "";
  return `<section class="wish band" id="next" aria-labelledby="wish-h">
    <div class="wish-grid">
      <div class="wish-main">
        <h2 id="wish-h">${tr("wish.title")}</h2>
        <p class="wish-sub">${tr("wish.sub")}</p>
        <div id="wish-rows">${wishRows()}</div>
      </div>
      <div class="wish-side" id="idea-slot">${ideaBox()}</div>
    </div>
  </section>`;
}

function footer() {
  return `<footer class="foot band">
    <a class="wordmark small" href="${hrefFor("")}" data-go="">${mark}<span>MyCityPulse</span></a>
    <p>${tr("footer.one")}<br>${tr("footer.two")}</p>
  </footer>`;
}

function dock() {
  return `<div class="dock" hidden>
    <button type="button" class="btn ghost" data-act="explore">${tr("nav.explore")}</button>
    ${requestsEnabled ? `<button type="button" class="btn" data-act="request">${tr("nav.request")}</button>` : ""}
  </div>`;
}

function home() {
  return `${nav(false)}
  <main>
    <section class="hero">
      <div class="hero-scene">${sceneSVG}</div>
      <div class="hero-copy band">
        <h1>${tr("hero.title")}</h1>
        <p class="sub">${tr("hero.sub")}</p>
        ${search()}
      </div>
    </section>
    <section class="cities band" id="cities" aria-labelledby="cities-h">
      <h2 id="cities-h">${tr("explore.title")}</h2>
      <div class="card-row">${CITIES.map(cityCard).join("")}${requestsEnabled ? requestCard() : ""}</div>
    </section>
  </main>
  ${footer()}${dock()}`;
}

function cityPage(c) {
  return `${nav(true)}
  <main class="city-page">
    <section class="city-head">
      <div class="art big" style="view-transition-name:art-${c.slug}">${c.art()}</div>
    </section>
    <section class="city-body band">
      <a class="back" href="${hrefFor("")}" data-go=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${tr("city.back")}</a>
      <h1>${esc(cityName(c))}</h1>
      <p class="city-state">${esc(cityState(c))}</p>
      ${c.transit ? "" : `<p class="city-note">${tr("city.note", { city: cityName(c) })}</p>`}
    </section>
    ${c.transit ? transitSection(c) : ""}
    ${c.wishlist ? `<div id="wish-slot">${wishlist()}</div>` : ""}
  </main>
  ${footer()}`;
}

/* ---------- getting around (city transit finder) ---------- */
const svcIcon = {
  metro: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 11h14M9 21l1.5-4M15 21l-1.5-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/></svg>`,
  brts: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 11h18M7 20v-3M17 20v-3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};

function placeBtn(name, cls = "") {
  return `<button type="button" class="place-link ${cls}" data-place="${esc(norm(name))}">${esc(name)}</button>`;
}

function neighbours(prev, next, endKey) {
  const fill = (k, a, b) => tr(k, { a: "\u0001", b: "\u0002" }).replace("\u0001", placeBtn(a)).replace("\u0002", b ? placeBtn(b) : "");
  if (prev && next && prev === next) return fill("go.both", prev);
  if (prev && next) return fill("go.between", prev, next);
  return fill(endKey, prev || next);
}

function stopResult(c) {
  const idx = transitIndex(c);
  const d = state.stop.key ? placeDetail(idx, idx.data.same?.[state.stop.key] || state.stop.key) : null;
  if (!d) {
    const picks = (c.transitPicks || []).map((n) => placeBtn(n, "chip")).join("");
    return picks ? `<div class="stop-picks"><p>${tr("go.try")}</p><div class="chips">${picks}</div></div>` : "";
  }
  const p = d.place;
  const metro = d.metro.map(({ line, prev, next }) => `<li class="svc-row">
      <span class="line-dot" style="background:${line.color}" aria-hidden="true"></span>
      <div><strong>${esc(line.name)}</strong>
      ${line.ordered
        ? `<p class="between">${neighbours(prev, next, "go.end")}</p>`
        : `<p class="between">${tr("go.onLine")}</p>`}</div>
    </li>`).join("");
  const busRows = (rows, svc) => rows.map(({ route, prev, next }) => `<li class="svc-row">
      <span class="route-no ${svc}" aria-hidden="true">${esc(route.no)}</span>
      <div><strong>${tr("go.route", { n: route.no })}</strong> <span class="ends">${route.loop ? tr("go.loop", { a: route.from }) : `${esc(route.from)} → ${esc(route.to)}`}</span>
      <p class="between">${neighbours(prev, next, "go.endRoute")}</p></div>
    </li>`).join("");
  const brts = busRows(d.brts, "brts");
  const amts = busRows(d.amts, "amts");
  return `<article class="stop-card" aria-labelledby="stop-h">
    <h3 id="stop-h" tabindex="-1">${esc(p.name)}</h3>
    ${metro ? `<h4 class="svc-h">${svcIcon.metro}${tr("go.metro")}</h4><ul class="svc-list">${metro}</ul>` : ""}
    ${brts ? `<h4 class="svc-h">${svcIcon.brts}${tr("go.brts")}</h4><ul class="svc-list">${brts}</ul>` : ""}
    ${amts ? `<h4 class="svc-h">${svcIcon.brts}${tr("go.amts")}</h4><ul class="svc-list">${amts}</ul>` : ""}
    ${brts || amts ? `<p class="link-note unofficial">${tr("go.busUnofficial", { date: fmtDate(c.transit.bus.updated) })}</p>` : ""}
    ${p.brtsLink ? `<p class="link-note">${tr("go.brtsLink")}</p>` : ""}
    <div id="note-slot">${stopNote(p)}</div>
  </article>`;
}

function stopNote(p) {
  if (!wishlistEnabled) return "";
  const n = state.note.key === p.key ? state.note : { text: "", status: "idle" };
  if (n.status === "done") return `<div class="stop-note"><p class="idea-done" role="status">${tr("go.noteThanks")}</p></div>`;
  const msg = n.status === "error" ? tr("form.error") : n.status === "short" ? tr("wish.short") : "";
  return `<form class="stop-note note-form" data-key="${esc(p.key)}" novalidate>
    <label for="note-text"><span>${tr("go.noteQ", { place: p.name })}</span></label>
    <textarea id="note-text" rows="2" maxlength="500" placeholder="${tr("go.notePh")}">${esc(n.text)}</textarea>
    <p class="req-msg" role="alert">${msg}</p>
    <button type="submit" class="btn ghost" ${n.status === "sending" ? "disabled" : ""}>${n.status === "sending" ? tr("form.sending") : tr("go.noteSend")}</button>
  </form>`;
}

function fmtDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString(state.lang === "en" ? "en-IN" : `${state.lang}-IN`, { day: "numeric", month: "short", year: "numeric" });
}

function transitSection(c) {
  const t = c.transit;
  const srcs = t.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(", ");
  const nLines = t.metro.lines.length, nRoutes = t.brts.routes.length + (t.amts?.routes.length || 0);
  const nos = (r) => new Set(r.map((x) => x.no)).size;
  return `<section class="go band" id="getting-around" aria-labelledby="go-h">
    <h2 id="go-h">${tr("go.title")}</h2>
    <p class="go-sub">${tr(nRoutes ? "go.sub" : "go.subMetro")}</p>
    <form class="search stop-search" role="search" autocomplete="off" novalidate>
      <label class="sr" for="stop-q">${tr("go.label")}</label>
      <svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
      <input id="stop-q" type="search" role="combobox" aria-expanded="false" aria-controls="stop-list" aria-autocomplete="list" placeholder="${tr("go.placeholder")}" value="${esc(state.stop.q)}" enterkeyhint="search" spellcheck="false" lang="en">
      <button type="submit" class="search-go" aria-label="${tr("go.label")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <ul id="stop-list" class="suggest" role="listbox" hidden></ul>
    </form>
    <div id="stop-result" aria-live="polite">${stopResult(c)}</div>
    <p class="go-src">${tr("go.coverage", { lines: nLines, brts: nos(t.brts.routes), amts: nos(t.amts?.routes || []) })} ${tr("go.sources", { date: fmtDate(t.checked) })} ${srcs}.</p>
  </section>`;
}

function showPlace(c, key, focus = true) {
  state.stop.key = key;
  const box = document.getElementById("stop-result");
  if (!box) return;
  box.innerHTML = stopResult(c);
  const input = document.getElementById("stop-q");
  const p = transitIndex(c).places.get(transitIndex(c).data.same?.[key] || key);
  if (input && p) { input.value = p.name; state.stop.q = p.name; }
  if (focus) document.getElementById("stop-h")?.focus({ preventScroll: false });
}

function wireStops(c) {
  const form = app.querySelector(".stop-search");
  const input = form.querySelector("input");
  const list = form.querySelector(".suggest");
  const idx = transitIndex(c);
  let items = [];
  let active = -1;
  const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
  const draw = () => {
    const q = input.value.trim();
    if (!q) { close(); return; }
    items = findPlaces(idx, q);
    list.innerHTML = items.length
      ? items.map((p, i) => {
        const tags = [p.metro.length ? tr("go.metro") : "", p.brts.length ? tr("go.brts") : "", p.amts.length ? tr("go.amts") : ""].filter(Boolean).join(" · ");
        return `<li id="stop-opt-${i}" role="option" aria-selected="${i === active}" data-i="${i}"><span class="opt-name">${esc(p.name)}</span><span class="opt-state">${tags}</span></li>`;
      }).join("")
      : `<li class="opt-note" aria-disabled="true">${tr("go.none", { q })}</li>`;
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    if (active >= 0 && items.length) input.setAttribute("aria-activedescendant", `stop-opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };
  const choose = (p) => { if (!p) return; close(); showPlace(c, p.key); };
  input.addEventListener("input", () => { state.stop.q = input.value; active = 0; draw(); }, { signal: pageSignal });
  input.addEventListener("focus", draw, { signal: pageSignal });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!items.length) return;
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      draw();
    } else if (e.key === "Escape") close();
  }, { signal: pageSignal });
  list.addEventListener("pointerdown", (e) => {
    const li = e.target.closest("[data-i]");
    if (!li) return;
    e.preventDefault();
    choose(items[+li.dataset.i]);
  }, { signal: pageSignal });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    items = findPlaces(idx, input.value);
    choose(items[active >= 0 && active < items.length ? active : 0]);
    if (!items.length) draw();
  }, { signal: pageSignal });
  document.addEventListener("pointerdown", (e) => { if (!form.contains(e.target)) close(); }, { capture: true, signal: pageSignal });
}

app.addEventListener("click", (e) => {
  const b = e.target.closest("[data-place]");
  if (!b) return;
  const c = currentCity();
  if (c?.transit) showPlace(c, b.dataset.place);
});

app.addEventListener("input", (e) => {
  if (e.target.id === "note-text") { const f = e.target.closest(".note-form"); state.note = { ...state.note, key: f.dataset.key, text: e.target.value }; }
});

app.addEventListener("submit", async (e) => {
  if (!e.target.classList.contains("note-form")) return;
  e.preventDefault();
  const c = currentCity();
  const key = e.target.dataset.key;
  const p = transitIndex(c).places.get(key);
  const slot = () => document.getElementById("note-slot");
  const text = (state.note.key === key ? state.note.text : "").trim();
  if (text.length < 3) { state.note = { key, text, status: "short" }; slot().innerHTML = stopNote(p); document.getElementById("note-text")?.focus(); return; }
  state.note = { key, text, status: "sending" };
  slot().innerHTML = stopNote(p);
  try { await saveStopNote({ city: c.slug, place: p.name, text, lang: state.lang }); state.note = { key, text: "", status: "done" }; }
  catch { state.note.status = "error"; }
  slot().innerHTML = stopNote(p);
});

/* ---------- render & behaviour ---------- */
let observers = [];
let pageCtl = new AbortController();
let pageSignal = pageCtl.signal;
function render() {
  observers.forEach((o) => o.disconnect());
  observers = [];
  pageCtl.abort();
  pageCtl = new AbortController();
  pageSignal = pageCtl.signal;
  const c = currentCity();
  document.documentElement.lang = state.lang;
  document.title = c ? `${cityName(c)} | MyCityPulse` : `MyCityPulse | ${t(state.lang, "hero.title").replace(/[.।]$/, "")}`;
  app.innerHTML = c ? cityPage(c) : home();
  if (!c) wireHome();
  else if (c.transit) wireStops(c);
}

function wireHome() {
  const hero = app.querySelector(".hero");
  const io = new IntersectionObserver(([e]) => hero.classList.toggle("paused", !e.isIntersecting), { threshold: 0.05 });
  io.observe(hero);
  observers.push(io);

  const dockEl = app.querySelector(".dock");
  const searchEl = app.querySelector(".search");
  const io2 = new IntersectionObserver(([e]) => { dockEl.hidden = e.isIntersecting || e.boundingClientRect.top > 0; });
  io2.observe(searchEl);
  observers.push(io2);

  wireSearch(searchEl);

  // Phones get a closer crop of the street, so people and buses read at thumb size.
  const svg = app.querySelector(".scene");
  const narrow = matchMedia("(max-width: 899px)");
  const fit = () => svg.setAttribute("viewBox", narrow.matches ? "250 300 1100 420" : "0 0 1600 720");
  fit();
  narrow.addEventListener("change", fit, { signal: pageSignal });
}

function wireSearch(form) {
  const input = form.querySelector("input");
  const list = form.querySelector(".suggest");
  let items = [];
  let active = -1;

  const draw = () => {
    const q = input.value.trim();
    const hits = searchCities(q);
    items = hits.map((c) => ({ kind: "city", c }));
    if (q.length >= 2 && !hits.length && requestsEnabled) items.push({ kind: "request", q });
    if (!q) { list.hidden = true; input.setAttribute("aria-expanded", "false"); return; }
    let html = items.map((it, i) => it.kind === "city"
      ? `<li id="opt-${i}" role="option" aria-selected="${i === active}" data-i="${i}"><span class="opt-name">${esc(cityName(it.c))}</span><span class="opt-state">${esc(cityState(it.c))}</span></li>`
      : `<li id="opt-${i}" role="option" aria-selected="${i === active}" data-i="${i}" class="opt-req"><span class="opt-name">${tr("search.requestIt", { q })}</span></li>`).join("");
    if (q.length >= 2 && !hits.length) html = `<li class="opt-note" aria-disabled="true">${tr("search.noMatch", { q })}</li>` + html;
    if (q.length < 2 && !hits.length) html = `<li class="opt-note" aria-disabled="true">${tr("search.none")}</li>`;
    list.innerHTML = html;
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    if (active >= 0) input.setAttribute("aria-activedescendant", `opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };

  const choose = (it) => {
    if (!it) return;
    if (it.kind === "city") go(it.c.slug);
    else openRequest(it.q);
  };

  input.addEventListener("input", () => { active = searchCities(input.value).length ? 0 : -1; draw(); });
  input.addEventListener("focus", draw);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!items.length) return;
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      draw();
    } else if (e.key === "Escape") { list.hidden = true; input.setAttribute("aria-expanded", "false"); }
  });
  list.addEventListener("pointerdown", (e) => {
    const li = e.target.closest("[data-i]");
    if (!li) return;
    e.preventDefault();
    choose(items[+li.dataset.i]);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    choose(items[active >= 0 ? active : 0]);
  });
  document.addEventListener("pointerdown", (e) => { if (!form.contains(e.target)) { list.hidden = true; input.setAttribute("aria-expanded", "false"); } }, { capture: true, signal: pageSignal });
}

function openRequest(prefill) {
  if (!requestsEnabled) return;
  if (currentCity()) { go(""); requestAnimationFrame(() => openRequest(prefill)); return; }
  Object.assign(state.req, { open: true, status: state.req.status === "done" && prefill ? "idle" : state.req.status });
  if (prefill != null) state.req.city = prefill;
  rerenderRequest();
  const card = document.getElementById("request");
  card.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
  const field = document.getElementById("req-city");
  if (field) setTimeout(() => field.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 350);
}

function rerenderRequest() {
  const card = document.getElementById("request");
  if (card) card.outerHTML = requestCard();
}

app.addEventListener("click", (e) => {
  const lang = e.target.closest("[data-lang]");
  if (lang) {
    state.lang = lang.dataset.lang;
    store.set("mcp_lang", state.lang);
    const y = scrollY;
    render();
    scrollTo(0, y);
    app.querySelector(`[data-lang="${state.lang}"]`)?.focus();
    return;
  }
  const link = e.target.closest("[data-go]");
  if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
    e.preventDefault();
    go(link.dataset.go);
    return;
  }
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (!act) return;
  if (act === "explore") {
    if (currentCity()) { go(""); return; }
    document.getElementById("cities").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
  } else if (act === "request") openRequest();
  else if (act === "toggle") {
    if (state.req.open) { state.req.open = false; rerenderRequest(); }
    else openRequest();
  } else if (act === "close") { state.req.open = false; rerenderRequest(); document.querySelector(".req-hit")?.focus(); }
  else if (act === "again") { Object.assign(state.req, { status: "idle", city: "", state: "" }); rerenderRequest(); document.getElementById("req-city")?.focus(); }
});

app.addEventListener("input", (e) => {
  if (e.target.id === "req-city") state.req.city = e.target.value;
  if (e.target.id === "req-state") state.req.state = e.target.value;
});

app.addEventListener("submit", async (e) => {
  if (!e.target.classList.contains("req-form")) return;
  e.preventDefault();
  const f = new FormData(e.target);
  const city = String(f.get("city") || "").trim();
  if (city.length < 2) { state.req.status = "invalid"; rerenderRequest(); document.getElementById("req-city")?.focus(); return; }
  state.req.status = "sending";
  rerenderRequest();
  try {
    await submitRequest({ city, state: f.get("state"), lang: state.lang, website: f.get("website") });
    Object.assign(state.req, { status: "done", saved: city });
  } catch {
    state.req.status = "error";
  }
  rerenderRequest();
  document.querySelector(".req-done button, .req-form .btn")?.focus();
});

// Small, purposeful play: a tapped bus, stall or tree gives a little hop.
app.addEventListener("pointerdown", (e) => {
  const el = e.target.closest?.(".scene .veh, .scene .tap");
  if (!el || reduceMotion.matches) return;
  el.classList.remove("poke");
  void el.getBBox();
  el.classList.add("poke");
  el.addEventListener("animationend", () => el.classList.remove("poke"), { once: true });
});

let lastWishStatus = wish.status;
onWishChange(() => {
  if (!currentCity()?.wishlist) return;
  const rows = document.getElementById("wish-rows");
  if (rows && wish.status === lastWishStatus) {
    const focused = document.activeElement?.dataset?.vote;
    rows.innerHTML = wishRows();
    if (focused) rows.querySelector(`[data-vote="${CSS.escape(focused)}"]`)?.focus();
  } else {
    const slot = document.getElementById("wish-slot");
    if (slot) slot.innerHTML = wishlist();
  }
  lastWishStatus = wish.status;
});

app.addEventListener("click", async (e) => {
  const v = e.target.closest("[data-vote]");
  if (v) {
    state.voteError = false;
    try { await toggleVote(v.dataset.vote); }
    catch { state.voteError = true; document.getElementById("wish-rows").innerHTML = wishRows(); }
    return;
  }
  if (e.target.closest('[data-act="idea-again"]')) {
    state.idea = { text: "", status: "idle" };
    document.getElementById("idea-slot").innerHTML = ideaBox();
    document.getElementById("idea-text")?.focus();
  }
});

app.addEventListener("input", (e) => { if (e.target.id === "idea-text") state.idea.text = e.target.value; });

app.addEventListener("submit", async (e) => {
  if (!e.target.classList.contains("idea-form")) return;
  e.preventDefault();
  const slot = () => document.getElementById("idea-slot");
  const text = state.idea.text.trim();
  if (text.length < 3) { state.idea.status = "short"; slot().innerHTML = ideaBox(); document.getElementById("idea-text")?.focus(); return; }
  state.idea.status = "sending";
  slot().innerHTML = ideaBox();
  try { await suggestIdea(text, state.lang); state.idea = { text: "", status: "done" }; }
  catch { state.idea.status = "error"; }
  slot().innerHTML = ideaBox();
  slot().querySelector("button")?.focus();
});

render();
startWishlist();
