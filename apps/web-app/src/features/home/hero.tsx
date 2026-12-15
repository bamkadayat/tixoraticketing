import Image from "next/image";
import { AccentHeading } from "@/components/common/accent-heading";
import { QuickSearch } from "@/features/home/quick-search";
import { ScrollHint } from "@/features/home/scroll-hint";
import { SearchForm } from "@/features/home/search-form";
import heroPhoto from "@/features/home/hero.jpg";

/* Mockup 01. The navbar floats over this section, so the top padding clears it. One solid primary
   overlay keeps every text at 4.5:1 or more, even over the brightest pixel of the photo (F1-AC6). */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-primary">
      <Image
        src={heroPhoto}
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-primary/85" />
      <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-6 px-6 pt-32 pb-12 text-center sm:pt-36">
        <p className="rounded-control border border-sky px-3 py-1 text-sm text-sky">
          Discover 148 events in Oslo this month
        </p>
        <AccentHeading
          as="h1"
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
        <QuickSearch />
        <div className="pt-6">
          <ScrollHint />
        </div>
      </div>
    </section>
  );
}
