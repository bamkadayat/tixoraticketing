import { AttendeeNav } from "@/components/layout/attendee-nav";
import { Footer } from "@/components/layout/footer";

/* Home only (mockup 01): navbar and main share one grid cell, so the hero runs full width behind the
   floating navbar. The page adds its own top space and container. */
export default function HomeLayout({ children }: LayoutProps<"/">) {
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
