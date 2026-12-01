-- Table for "Request your city". Written only by the server (service role);
-- row level security is on with no public policies, so the browser cannot read or write it.
create table if not exists public.city_requests (
  id bigint generated always as identity primary key,
  city text not null check (char_length(city) between 2 and 80),
  state text check (state is null or char_length(state) <= 80),
  lang text not null default 'en' check (lang in ('en', 'hi', 'gu')),
  created_at timestamptz not null default now()
);

alter table public.city_requests enable row level security;

-- A quick tally view for reading demand: which cities, how many asks.
create or replace view public.city_request_tally
with (security_invoker = true) as
select lower(city) as city, count(*) as requests, max(created_at) as latest
from public.city_requests
group by lower(city)
order by requests desc;
