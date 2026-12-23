import Image from "next/image";
import { AccentHeading } from "@/components/common/accent-heading";
import { SearchForm } from "@/features/home/search-form";
import heroPhoto from "@/features/home/hero.webp";

/* Mockup 01. The navbar floats over this section, so the top padding clears it. The photo is the LCP
   element. One flat primary overlay, as light as the brightest pixels behind the text allow, keeps every
   hero text at 4.5:1 or more at every width from 360 to 1920 px (F1-AC6). */
export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-primary">
      <Image
        src={heroPhoto}
        alt=""
        fill
        placeholder="blur"
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-primary/75" />
      <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-6 px-6 pt-40 pb-24 text-center sm:pt-44">
        <AccentHeading
          as="h1"
          id="hero-heading"
          light="Find what's"
          accent="happening in Norway"
          onDark
          stacked
          className="text-5xl sm:text-6xl md:text-7xl"
        />
        <p className="max-w-xl text-lg text-white">
          Concerts, club nights, talks and festivals at small venues you'll never forget.
        </p>
        <SearchForm />
      </div>
    </section>
  );
}
