import type { Venue } from "@tixora/shared";

type Access = Venue["accessibility"];
const allAccess: Access = { stepFree: true, hearingLoop: true, accessibleToilet: true, quietZone: true };
const basicAccess: Access = { stepFree: true, hearingLoop: false, accessibleToilet: true, quietZone: false };
const stairsOnly: Access = {
  stepFree: false,
  hearingLoop: false,
  accessibleToilet: false,
  quietZone: false,
  notes: "Basement venue, 14 steps, no lift.",
};

export const venues = {
  victoria: v(
    "v-victoria",
    "Victoria Nasjonal Jazzscene",
    "Karl Johans gate 35",
    "Oslo",
    "0162",
    59.914,
    10.738,
    allAccess,
  ),
  blaa: v("v-blaa", "Blå", "Brenneriveien 9C", "Oslo", "0182", 59.92, 10.752, basicAccess),
  hulen: v("v-hulen", "Hulen", "Olav Ryes vei 48", "Bergen", "5007", 60.384, 5.329, stairsOnly),
  grieghallen: v(
    "v-grieghallen",
    "Grieghallen",
    "Edvard Griegs plass 1",
    "Bergen",
    "5015",
    60.388,
    5.329,
    allAccess,
  ),
  olavshallen: v(
    "v-olavshallen",
    "Olavshallen",
    "Kjøpmannsgata 44",
    "Trondheim",
    "7011",
    63.433,
    10.402,
    allAccess,
  ),
  tou: v("v-tou", "Tou Scene", "Kvitsøygata 25", "Stavanger", "4014", 58.975, 5.739, basicAccess),
  kulturhus: v(
    "v-kulturhus",
    "Tromsø Kulturhus",
    "Grønnegata 87",
    "Tromsø",
    "9008",
    69.649,
    18.957,
    allAccess,
  ),
} satisfies Record<string, Venue>;

function v(
  id: string,
  name: string,
  address: string,
  city: Venue["city"],
  postalCode: string,
  lat: number,
  lng: number,
  accessibility: Access,
): Venue {
  return { id, name, address, city, postalCode, lat, lng, accessibility };
}
