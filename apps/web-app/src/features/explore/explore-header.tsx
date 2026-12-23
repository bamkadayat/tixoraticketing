import Image from "next/image";
import type { ExploreQuery } from "@/features/explore/explore-url";
import { HeaderSearch } from "@/features/explore/header-search";

type ExploreHeaderProps = { filters: ExploreQuery };

/* A full-width photo band under the floating navbar (its top padding clears the bar). One flat primary
   overlay keeps the white text above 4.5:1 even over a pure white pixel of the photo. */
export function ExploreHeader({ filters }: ExploreHeaderProps) {
  return (
    <div className="relative isolate overflow-hidden bg-primary">
      <Image
        src="/explore/header.webp"
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-primary/70" />
      <div className="mx-auto max-w-[1180px] px-6 pt-26 pb-10 text-white">
        <h1 className="font-heading text-4xl font-bold sm:text-5xl md:text-6xl">Explore events</h1>
        <p className="mt-2 text-lg">The best small-venue experiences happening across Norway.</p>
        <HeaderSearch filters={filters} />
      </div>
    </div>
  );
}
