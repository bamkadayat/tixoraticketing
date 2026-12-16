import Link from "next/link";
import { Button } from "@/components/ui/button";

/* The way out of an empty tab (F5-AC5). */
export function ExploreLink() {
  return (
    <Button asChild className="h-12 px-6 text-base font-semibold">
      <Link href="/events">Explore events</Link>
    </Button>
  );
}
