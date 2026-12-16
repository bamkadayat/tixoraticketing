import { AttendeeNav } from "@/components/layout/attendee-nav";
import { Footer } from "@/components/layout/footer";

/* Pages with a full-width hero (home, mockup 01; event details, mockup 04): navbar and main share one
   grid cell, so the hero runs behind the floating navbar. Each page adds its own top space and container. */
export default function HeroLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="grid flex-1">
        <div className="z-10 col-start-1 row-start-1 self-start">
          <AttendeeNav />
        </div>
        <main id="main" tabIndex={-1} className="col-start-1 row-start-1 min-w-0 focus:outline-none">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}
