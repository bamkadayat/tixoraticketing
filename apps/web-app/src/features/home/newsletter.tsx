import { MailIcon } from "lucide-react";
import { NewsletterForm } from "@/features/home/newsletter-form";

/* Flat primary banner with no photo (R-DESIGN). White and mist-light text stay far
   above 4.5:1 on primary. UI only: signup comes later with the API. */
export function Newsletter() {
  return (
    <section aria-labelledby="newsletter-heading">
      <div className="mx-auto max-w-[1180px] px-6 pb-16 md:pb-24">
        <div className="flex flex-col gap-6 rounded-card bg-primary p-6 md:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <MailIcon aria-hidden="true" className="mt-1 size-8 shrink-0 text-amber" />
            <div>
              <h2 id="newsletter-heading" className="font-heading text-2xl font-bold text-white">
                Get event tips from Norway
              </h2>
              <p className="mt-1 text-mist-light">
                Be the first to know about new events and ticket releases.
              </p>
            </div>
          </div>
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
