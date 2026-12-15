import type { City } from "@tixora/shared";

const cities: { city: City; lat: number; lon: number }[] = [
  { city: "Oslo", lat: 59.91, lon: 10.75 },
  { city: "Bergen", lat: 60.39, lon: 5.32 },
  { city: "Trondheim", lat: 63.43, lon: 10.39 },
  { city: "Stavanger", lat: 58.97, lon: 5.73 },
  { city: "Tromsø", lat: 69.65, lon: 18.96 },
];
const maxDistanceKm = 150;

/* Great-circle distance (haversine) in kilometres. */
function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

function nearestCity(lat: number, lon: number): City | "" {
  let best: { city: City | ""; km: number } = { city: "", km: maxDistanceKm };
  for (const c of cities) {
    const km = distanceKm(lat, lon, c.lat, c.lon);
    if (km <= best.km) best = { city: c.city, km };
  }
  return best.city;
}

/* F1-AC2: asks for the location and returns the nearest Explore city, or "" (All of Norway) when the
   visitor says no, the browser can't tell within 10 s, or no city is within 150 km. */
export function findNearMe(): Promise<City | ""> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve("");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve(nearestCity(position.coords.latitude, position.coords.longitude));
      },
      () => {
        resolve("");
      },
      { timeout: 10_000, maximumAge: 600_000 },
    );
  });
}
