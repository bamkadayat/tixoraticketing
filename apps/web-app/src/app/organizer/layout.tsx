import { OrganizerContainer } from "@/components/layout/organizer-container";
import { OrganizerNav } from "@/components/layout/organizer-nav";

export default function OrganizerLayout({ children }: LayoutProps<"/organizer">) {
  return (
    <>
      <OrganizerNav />
      <main id="main" tabIndex={-1} className="pt-10 pb-16 focus:outline-none">
        <OrganizerContainer>{children}</OrganizerContainer>
      </main>
    </>
  );
}
