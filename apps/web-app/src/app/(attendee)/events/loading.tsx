import { LoadingGrid } from "@/components/common/loading-grid";
import { ExploreHeader } from "@/features/explore/explore-header";

export default function Loading() {
  return (
    <div className="pb-16">
      <ExploreHeader />
      <LoadingGrid label="Loading events" className="mt-10" />
    </div>
  );
}
