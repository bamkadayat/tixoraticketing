import { AttendeeNav } from "@/components/layout/attendee-nav";
import { Footer } from "@/components/layout/footer";

export default function AttendeeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AttendeeNav />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1180px] px-6 pt-10 focus:outline-none">
        {children}
      </main>
      <Footer />
    </>
  );
}
