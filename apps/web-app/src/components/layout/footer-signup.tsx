import { FooterSignupForm } from "./footer-signup-form";

/* Shows on every page, home included, next to the home "Get event tips from Norway" banner (#301). */
export function FooterSignup() {
  return (
    <section
      aria-labelledby="footer-signup-heading"
      className="md:col-span-2 lg:col-span-1 lg:border-l lg:border-mist/20 lg:pl-10"
    >
      <h2 id="footer-signup-heading" className="font-heading text-xl font-bold">
        Get event updates
      </h2>
      <p className="mt-3 max-w-sm text-mist-light">
        Be the first to know about new events and special offers.
      </p>
      <FooterSignupForm />
    </section>
  );
}
