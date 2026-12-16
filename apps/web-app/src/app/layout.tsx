import { Inter, Outfit } from "next/font/google";
import { RoleSwitcher } from "@/components/layout/role-switcher";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], display: "swap", variable: "--font-outfit" });

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="bg-white font-sans text-primary">
        {/* R-A11Y-2: every layout's <main id="main"> is the target. */}
        <a
          href="#main"
          className="sr-only rounded-control bg-primary px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Skip to main content
        </a>
        {children}
        <RoleSwitcher />
        {/* One toast area for every page; bottom-center keeps it clear of the role switcher. */}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
