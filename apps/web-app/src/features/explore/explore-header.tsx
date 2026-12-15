import { AccentHeading } from "@/components/common/accent-heading";

/* Mockup 02. Also shown by the route's loading.tsx. */
export function ExploreHeader() {
  return (
    <div className="text-center">
      <AccentHeading as="h1" light="Explore" accent="Events" className="md:text-6xl" />
      <p className="mt-3 text-muted">The best small-venue experiences happening across Norway.</p>
    </div>
  );
}
