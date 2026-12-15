import Image from "next/image";
import { AccentHeading } from "@/components/common/accent-heading";
import { HeroVideo } from "@/features/home/hero-video";
import { QuickSearch } from "@/features/home/quick-search";
import { ScrollHint } from "@/features/home/scroll-hint";
import { SearchForm } from "@/features/home/search-form";
import heroPhoto from "@/features/home/hero.jpg";

/* Mockup 01. The navbar floats over this section, so the top padding clears it. One solid primary
   overlay keeps every text at 4.5:1 or more, even over a pure white pixel of the photo or video
   (F1-AC6, F1-AC-V1). Photo and video sit at -z-20 so the overlay covers both while the video's pause
   button still comes last in the tab order. */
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
      <div className="absolute inset-0 -z-10 bg-primary/85" />
      <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-6 px-6 pt-32 pb-12 text-center sm:pt-36">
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
        <QuickSearch />
        <div className="pt-6">
          <ScrollHint />
        </div>
      </div>
      <HeroVideo />
    </section>
  );
}
