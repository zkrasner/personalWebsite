import type { Project } from "./types";

export const tinyIpswich: Project = {
  slug: "tiny-ipswich",
  title: "Tiny Ipswich",
  tagline: "A small 3D model of Ipswich, Massachusetts, built from public data",
  description:
    "A toy-sized 3D town you can fly around in the browser. Every building, road and marsh comes from public data, and the trains, weather, tides, river and aircraft overhead are live.",

  type: "side",
  status: "live",
  startDate: "2026-12",

  role: "Solo",
  teamSize: 1,

  coverImage: "/projects/tiny-ipswich.png",
  screenshots: [
    {
      src: "/projects/tiny-ipswich-plover.png",
      alt: "Tiny Ipswich on a phone, flying as a piping plover over the Ipswich River",
      caption: "On a phone, flying as the plover over the Ipswich River",
    },
  ],

  tech: {
    frontend: [
      "React",
      "TypeScript",
      "three.js",
      "React Three Fiber",
      "Vite",
      "Tailwind CSS",
    ],
    backend: ["Python"],
    data: ["USGS 3DEP LiDAR", "MassGIS", "OpenStreetMap"],
    infrastructure: ["Cloudflare Pages", "Google Cloud Run"],
    testing: ["Vitest"],
    other: [
      "Web Workers",
      "MBTA API",
      "Open-Meteo",
      "USGS Water Services",
      "adsb.fi",
      "NOAA Tides",
    ],
  },

  problem: [
    "Massachusetts publishes a remarkable amount of data about Ipswich: LiDAR elevation, land cover, every building footprint and parcel, road centerlines, tide predictions and live train schedules. Almost nobody ever sees it, because it lives in GIS portals and APIs.",
    "I wanted a small, friendly 3D model of the town that anyone could open in a browser and find their own street on. Tiny Wien's miniature Vienna was the spark, but Ipswich, with its salt marsh, tidal river and First Period houses, called for its own approach.",
  ],

  approach: [
    "Wrote a Python pipeline that turns public data into a tiled world: USGS 3DEP elevation, MassGIS land cover, buildings and parcels, MassDOT roads, OpenStreetMap businesses and NOAA tide predictions.",
    "Fitted roof shapes from USGS LiDAR and sampled roof colors from 2025 aerial imagery. The fits are committed to the repo, so rebuilding the town does not download gigabytes of point clouds.",
    "Built the viewer in React and three.js. It streams 3 km tiles around the camera and builds their meshes in Web Workers, so flying around stays smooth.",
    "Kept live data in the browser with no API keys: MBTA schedules move the commuter rail trains, Open-Meteo drives rain, snow and frozen ponds, USGS gauges set the Ipswich River's flow, and a small Cloud Run relay with a 10 second cache shows real aircraft overhead.",
    "Ships as about 270 static files on Cloudflare Pages, so there is no server or database to run and traffic spikes cost nothing. The relay is capped at one instance and scales to zero when idle.",
  ],

  outcomes: [
    "Live at the link above, with street lights and headlights after dark, a 40 stop historic walking tour, address and business search, and a piping plover you can fly around Crane Beach.",
  ],

  metrics: [
    { label: "Buildings", value: "6,777" },
    { label: "Searchable addresses", value: "4,653" },
    { label: "Historic tour stops", value: "40" },
    { label: "Hosting cost", value: "$0/month" },
  ],

  links: [{ label: "Live site", url: "https://tinyipswich.live" }],
};
