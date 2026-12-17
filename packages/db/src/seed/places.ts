/* Copied from the web app's mock fixtures (apps/web-app/src/lib/api/mock/fixtures), with the same IDs, so every
   web URL keeps working against the real API (B1). */

export const organizers = [
  { id: "org-nordlys", name: "Nordlys Events", verified: true },
  { id: "org-fjord", name: "Fjord Live", verified: false },
];

const allAccess = { stepFree: true, hearingLoop: true, accessibleToilet: true, quietZone: true };
const basicAccess = { stepFree: true, hearingLoop: false, accessibleToilet: true, quietZone: false };
const stairsOnly = {
  stepFree: false,
  hearingLoop: false,
  accessibleToilet: false,
  quietZone: false,
  accessibilityNotes: "Basement venue, 14 steps, no lift.",
};

export const venues = [
  {
    id: "v-victoria",
    name: "Victoria Nasjonal Jazzscene",
    address: "Karl Johans gate 35",
    city: "Oslo",
    postalCode: "0162",
    lat: 59.914,
    lng: 10.738,
    ...allAccess,
  },
  {
    id: "v-blaa",
    name: "Blå",
    address: "Brenneriveien 9C",
    city: "Oslo",
    postalCode: "0182",
    lat: 59.92,
    lng: 10.752,
    ...basicAccess,
  },
  {
    id: "v-hulen",
    name: "Hulen",
    address: "Olav Ryes vei 48",
    city: "Bergen",
    postalCode: "5007",
    lat: 60.384,
    lng: 5.329,
    ...stairsOnly,
  },
  {
    id: "v-grieghallen",
    name: "Grieghallen",
    address: "Edvard Griegs plass 1",
    city: "Bergen",
    postalCode: "5015",
    lat: 60.388,
    lng: 5.329,
    ...allAccess,
  },
  {
    id: "v-olavshallen",
    name: "Olavshallen",
    address: "Kjøpmannsgata 44",
    city: "Trondheim",
    postalCode: "7011",
    lat: 63.433,
    lng: 10.402,
    ...allAccess,
  },
  {
    id: "v-tou",
    name: "Tou Scene",
    address: "Kvitsøygata 25",
    city: "Stavanger",
    postalCode: "4014",
    lat: 58.975,
    lng: 5.739,
    ...basicAccess,
  },
  {
    id: "v-kulturhus",
    name: "Tromsø Kulturhus",
    address: "Grønnegata 87",
    city: "Tromsø",
    postalCode: "9008",
    lat: 69.649,
    lng: 18.957,
    ...allAccess,
  },
] as const;

export type VenueId = (typeof venues)[number]["id"];
