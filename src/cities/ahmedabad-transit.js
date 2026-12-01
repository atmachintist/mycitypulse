// Ahmedabad public transit lists, taken only from the sources named in `sources`.
// Nothing here is invented: a station or stop is listed only if its source lists it.
// Metro is GMRC's own list. Buses (BRTS and AMTS) come from a volunteer-made GTFS feed,
// regenerated with tools/gtfs_extract.py, and are shown as unofficial.
import { ahmedabadBusFeed as feed } from "./ahmedabad-buses.js";

const busRoutes = (list) => list.map((r) => {
  const stops = r.s.map((i) => feed.names[i]);
  // A loop's last stop is its first again; keep it once so "either side" wraps round.
  if (r.loop) stops.pop();
  return { no: r.no, from: stops[0], to: r.loop ? stops[0] : stops[stops.length - 1], loop: !!r.loop, stops };
});

export const ahmedabadTransit = {
  checked: "2026-11-28",
  sources: [
    { service: "metro", label: "Gujarat Metro Rail (GMRC): Ahmedabad stations and Route & Fares", url: "https://www.gujaratmetrorail.com/ahmedabad/route-and-fares/" },
    { service: "metro", label: "Wikipedia: BRTS connections at metro stations", url: "https://en.wikipedia.org/wiki/List_of_Ahmedabad_Metro_stations" },
    { service: "bus", label: "Volunteer-made AMTS and BRTS feed (unofficial)", url: "https://github.com/croyla/amd-gtfs" },
  ],
  // Metro stations whose Wikipedia line page lists an Ahmedabad BRTS connection (GMRC names).
  brtsLink: ["Sabarmati", "AEC", "Kohinoor Ranip", "ADC Bank Vadaj", "Gurukul Road", "Rabari Colony"],
  // Shown under the finder so nobody reads the lists as complete.
  partial: true,
  // Metro: the 54 stations in service, in line order, named as GMRC's site names them
  // (station list and Route & Fares lookups, read 2026-11-28; site last updated 27 Nov 2026).
  // GMRC publishes no station coordinates, so the finder can't say which station is nearest.
  metro: {
    lines: [
      {
        id: "red", name: "Red Line", color: "#c0392b", ordered: true,
        stations: ["Fortune Motera Stadium", "Sabarmati", "AEC", "Sabarmati Railway Station", "Kohinoor Ranip", "ADC Bank Vadaj", "Vijaynagar", "Usmanpura", "Old High Court", "Gandhigram", "Paldi", "Shreyas", "Rajivnagar", "Jivraj Park", "APMC"],
      },
      {
        id: "blue", name: "Blue Line", color: "#2f6fa8", ordered: true,
        stations: ["Thaltej Gam", "Thaltej", "Doordarshan Kendra", "Gurukul Road", "Gujarat University", "Commerce Six Road", "SP Stadium", "Old High Court", "Shahpur", "Gheekanta", "Kalupur Metro Station", "Kankaria East", "Apparel Park", "Amraivadi", "Rabari Colony", "Vastral", "Nirant Cross Road", "Vastral Gam"],
      },
      {
        id: "yellow", name: "Yellow Line", color: "#c79a16", ordered: true,
        stations: ["Fortune Motera Stadium", "Koteshwar Road", "Vishwakarma College", "Tapovan Circle", "Narmada Canal", "Koba Circle", "Juna Koba", "Koba Gaam", "GNLU", "Raysan", "Randesan", "Dholakuva Circle", "Infocity", "Sector-1", "Sector 10A", "Sachivalaya", "Akshardham", "Juna Sachivalaya", "Sector-16", "Sector-24", "Mahatama Mandir"],
      },
      {
        id: "violet", name: "Violet Line", color: "#7a4f9a", ordered: true,
        stations: ["GNLU", "PDEU", "Gift City"],
      },
    ],
  },
  // Other spellings people search by, from the Wikipedia pages this file used before GMRC.
  aka: {
    "Fortune Motera Stadium": ["Motera Stadium", "Motera"],
    "Kohinoor Ranip": ["Ranip"],
    "ADC Bank Vadaj": ["Vadaj"],
    "Vijaynagar": ["Vijay Nagar"],
    "Rajivnagar": ["Rajiv Nagar"],
    "Kalupur Metro Station": ["Kalupur Railway Station"],
    "Amraivadi": ["Amraiwadi"],
    "Koba Gaam": ["Koba Gam"],
    "Sector-1": ["Sector 1 Gandhinagar"],
    "Sector 10A": ["Sector 10A Gandhinagar"],
    "Sector-16": ["Sector 16 Gandhinagar"],
    "Sector-24": ["Sector 24 Gandhinagar"],
    "Mahatama Mandir": ["Mahatma Mandir"],
    "Gift City": ["GIFT City"],
  },
  // Buses: unofficial. The feed's maker built it from the AMTS and Janmarg (AJL) websites;
  // its last update is dated 30 Sep 2026. One direction per main branch of each route.
  bus: { unofficial: true, updated: "2026-09-30", feedUrl: "https://github.com/croyla/amd-gtfs" },
  brts: { routes: busRoutes(feed.brts) },
  amts: { routes: busRoutes(feed.amts) },
  // Names the sources spell differently for the same place (normalised name -> shared key).
  same: {},
};
