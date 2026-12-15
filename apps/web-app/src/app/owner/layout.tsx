import { OwnerSidebar } from "@/components/layout/owner-sidebar";

export default function OwnerLayout({ children }: LayoutProps<"/owner">) {
  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      <OwnerSidebar />
      <main id="main" tabIndex={-1} className="flex-1 px-6 py-10 focus:outline-none md:px-12">
        {children}
      </main>
    </div>
  );
}
