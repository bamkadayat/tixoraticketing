import type { Metadata } from "next";
import Link from "next/link";
import { AttendeeNav } from "@/components/layout/attendee-nav";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found – Tixora" };

/* Shown for unknown addresses and when a page calls notFound(), e.g. an event that does not exist.
   It renders in the root layout only, so it brings the attendee nav and footer itself. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AttendeeNav />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1180px] flex-1 px-6 pt-16 focus:outline-none"
      >
        <p className="font-heading text-sm font-bold tracking-[0.2em] text-blue-dark">404</p>
        <h1 className="mt-2 font-heading text-4xl font-light md:text-5xl">
          Page <span className="font-bold text-blue-dark">not found</span>
        </h1>
        <p className="mt-4 max-w-md text-muted">
          The page may have moved, or the link has a typo. The event you are looking for may also have ended.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/events">Explore events</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">Go to the home page</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
