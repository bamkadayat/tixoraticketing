import { SearchIcon, StarIcon, TicketIcon } from "lucide-react";
import { AccentHeading } from "@/components/common/accent-heading";

const steps = [
  { title: "Discover", text: "Find events near you, from concerts to culture and more.", Icon: SearchIcon },
  { title: "Book", text: "Get your tickets quickly and securely.", Icon: TicketIcon },
  { title: "Experience", text: "Show your QR pass at the door and enjoy the event.", Icon: StarIcon },
];

/* The <ol> gives the order to screen readers. One row with thin dividers on desktop; on phones compact
   rows with the icon beside the title and text (#364). The icons only decorate the titles, so they are
   hidden from screen readers. */
export function HowItWorks() {
  return (
    <section aria-labelledby="steps-heading">
      <div className="mx-auto max-w-[1180px] px-6 pb-16 md:pb-24">
        <AccentHeading
          id="steps-heading"
          bold="Discover. Book."
          accent="Experience."
          className="text-3xl md:text-4xl"
        />
        <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-gray-200">
          {steps.map(({ title, text, Icon }) => (
            <li key={title} className="flex gap-4 md:block md:px-8 md:first:pl-0 md:last:pr-0">
              <span
                aria-hidden="true"
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-control bg-action/15 text-action"
              >
                <Icon className="size-6" />
              </span>
              <div>
                <h3 className="font-heading text-xl font-bold text-primary md:mt-4">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
