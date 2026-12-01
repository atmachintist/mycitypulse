# MyCityPulse

Your city, made easier. A city-agnostic homepage with Ahmedabad as the first city.

## Run it

```
npm install
npm run dev
```

`npm run build` writes the site to `dist/`. Vercel builds and serves it from this repo.

## What's in it

- `src/main.js`: the pages (home, city page, stop finder), with history routing.
- `src/i18n.js`: English, Hindi and Gujarati text.
- `src/cities/`: city data. Ahmedabad's Metro follows GMRC's station list. AMTS and BRTS come from a volunteer-made GTFS feed and are shown as unofficial, with the feed's date.
- `tools/gtfs_extract.py`: turns that feed into `src/cities/ahmedabad-buses.js`.
- `api/city-request.js` and `supabase/city_requests.sql`: saving "Request your city" to Supabase.

## Switches (set as Vercel environment variables, then redeploy)

- `VITE_CITY_REQUESTS=api` shows the Request your city card. It also needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, and the table from `supabase/city_requests.sql`. Without these the card stays hidden, so the page never offers a form that saves nowhere.
- The feature wishlist and per-stop notes only run in the claude.ai preview for now, and stay hidden on the live site.
