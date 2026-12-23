import { FooterColumns } from "./footer-columns";
import { FooterSignup } from "./footer-signup";
import { Logo } from "./logo";
import { Mountains } from "./mountains";

/* Flat navy footer (#284): brand, link columns, signup (not on home), a mountain ridge and the test-mode
   note. Small screens stack everything and fold the link columns. */
export function Footer() {
  return (
    <footer className="mt-24 flex flex-col bg-primary text-white">
      <div className="mx-auto grid w-full max-w-[1180px] gap-10 px-6 pt-14 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.3fr)]">
        <div className="lg:pr-4">
          <Logo onDark />
          <p className="mt-6 font-heading text-2xl font-bold">Discover. Book. Experience.</p>
          <p className="mt-3 max-w-sm text-mist">
            Fair ticketing for small venues, festivals and unique events across Norway.
          </p>
        </div>
        <div className="lg:border-l lg:border-mist/20 lg:pl-10">
          <FooterColumns />
        </div>
        <FooterSignup />
      </div>
      <div className="order-last md:order-none">
        <Mountains />
      </div>
      <div className="mx-auto w-full max-w-[1180px] px-6 pb-8 max-md:pt-10">
        <div className="flex flex-col gap-3 border-t border-mist/20 pt-6 text-sm text-mist md:flex-row md:items-center md:justify-between">
          <p>© 2026 Tixora Ticketing · Portfolio demo</p>
          <p className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-blue-dark/40 px-3 py-1 font-medium text-white">Test mode</span>
            Payments in test mode. No real tickets are sold.
          </p>
        </div>
      </div>
    </footer>
  );
}
