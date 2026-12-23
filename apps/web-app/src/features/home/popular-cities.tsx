import Image from "next/image";
import Link from "next/link";
import type { City } from "@tixora/shared";
import { AccentHeading } from "@/components/common/accent-heading";
import { CardRow } from "@/features/home/card-row";
import { searchUrl } from "@/features/home/search-url";

/* The five Explore cities (Q-016). Photos and credits: public/home/cities/CREDITS.md. */
const cities: { city: City; file: string; alt: string }[] = [
  { city: "Oslo", file: "oslo", alt: "The Barcode high-rises at dusk, mirrored in the water" },
  { city: "Bergen", file: "bergen", alt: "The colourful wooden houses of Bryggen along the harbour" },
  { city: "Trondheim", file: "trondheim", alt: "Old wooden wharf houses on stilts along the Nidelva river" },
  {
    city: "Stavanger",
    file: "stavanger",
    alt: "The harbour with yellow wooden houses and the Valberg tower",
  },
  { city: "Tromsø", file: "tromso", alt: "The town in winter from above, with the bridge across the strait" },
];

/* Same row as Popular events: arrows on narrow screens, hidden on desktop where all five fit. The link
   is the city name; its ::after covers the photo, so the whole card is clickable. The footer's own
   top margin (mt-24) is the gap below. The negative margin takes back the row's 12px focus padding, and
   32px more on phones, so the city names sit 64px (96px from md) above the footer like the other sections. */
export function PopularCities() {
  return (
    <section aria-labelledby="cities-heading" className="-mb-11 md:-mb-3">
      <div className="mx-auto grid max-w-[1180px] grid-cols-[1fr_auto] gap-x-4 gap-y-8 px-6">
        <AccentHeading id="cities-heading" light="POPULAR" accent="CITIES" className="min-w-0" />
        <CardRow count={cities.length} noun="cities" navClassName="lg:hidden">
          {cities.map(({ city, file, alt }) => (
            <li
              key={city}
              className="relative w-[70%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] md:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-6rem)/5)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-leaf">
                <Image
                  src={`/home/cities/${file}.webp`}
                  alt={alt}
                  fill
                  sizes="(min-width: 1024px) 220px, (min-width: 640px) 50vw, 70vw"
                  className="object-cover"
                />
              </div>
              <Link
                href={searchUrl("", city)}
                className="mt-3 block font-heading text-lg font-semibold text-primary outline-none after:absolute after:inset-0 after:rounded-card hover:text-blue-dark focus-visible:after:outline-3 focus-visible:after:outline-solid focus-visible:after:outline-blue-dark"
              >
                {city}
              </Link>
            </li>
          ))}
        </CardRow>
      </div>
    </section>
  );
}
