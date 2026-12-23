import { MailIcon } from "lucide-react";
import { NewsletterForm } from "@/features/home/newsletter-form";
import { NewsletterPhoto } from "@/features/home/newsletter-photo";

/* Primary banner with a mountain photo behind the form (#283). The heading and text sit on solid
   primary, so white and mist-light stay far above 4.5:1; the photo is toned so the white note under
   the form keeps 5:1. Below lg the form's wrapper reaches the banner edges to frame the photo; from
   lg it is static, so the photo anchors to the banner. UI only: signup comes later with the API. */
export function Newsletter() {
  return (
    <section aria-labelledby="newsletter-heading">
      <div className="mx-auto max-w-[1180px] px-6 pb-16 md:pb-24">
        <div className="relative isolate flex flex-col gap-6 overflow-hidden rounded-card bg-primary p-6 md:p-8 lg:flex-row lg:items-center lg:justify-between">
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
          <div className="relative -mx-6 -mb-6 px-6 pt-8 pb-6 md:-mx-8 md:-mb-8 md:px-8 md:pb-8 lg:static lg:m-0 lg:w-full lg:max-w-md lg:p-0">
            <NewsletterPhoto />
            <NewsletterForm />
          </div>
        </div>
      </div>
    </section>
  );
}
