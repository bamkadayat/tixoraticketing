import type { Event } from "@tixora/shared";
import { CoverImage } from "@/components/common/cover-image";
import { categoryLabel } from "@/lib/format";

type StubCoverProps = { event: Event };

/* The order's event cover, or CoverImage's dark block when there is none (Q-031), with the
   category tag in its top-left corner (#306). */
export function StubCover({ event }: StubCoverProps) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-control md:aspect-auto md:min-h-48 lg:min-h-52">
      <CoverImage
        src={event.coverImage}
        alt={event.coverAlt}
        sizes="(min-width: 1024px) 320px, (min-width: 768px) 224px, 100vw"
      />
      <span className="absolute top-3 left-3 rounded-control bg-amber px-2.5 py-1 text-sm font-semibold text-primary">
        {categoryLabel(event.category)}
      </span>
    </div>
  );
}
