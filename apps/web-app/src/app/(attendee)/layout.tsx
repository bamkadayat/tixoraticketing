import { AttendeeNav } from "@/components/layout/attendee-nav";
import { Footer } from "@/components/layout/footer";

/* At least one screen tall, with main taking the free space, so the footer stays at the bottom on
   short pages. */
export default function AttendeeLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <AttendeeNav />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1180px] flex-1 px-6 pt-10 focus:outline-none"
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}
