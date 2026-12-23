"use client";

import { usePathname } from "next/navigation";
import { FooterSignupForm } from "./footer-signup-form";

/* The home page already has the "Get event tips from Norway" banner, so the footer leaves its signup
   out there (#284). Everywhere else it shows. */
export function FooterSignup() {
  const pathname = usePathname();
  if (pathname === "/") return null;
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
