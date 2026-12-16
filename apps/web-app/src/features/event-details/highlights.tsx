import { Star } from "lucide-react";
import { sectionHeading } from "@/features/event-details/section-styles";

type HighlightsProps = { highlights: string[] };

/* Mockup 04's icon tiles. Highlights are free text with no icon in the data, so every tile shares one
   neutral icon. The section is left out when the event has none. */
export function Highlights({ highlights }: HighlightsProps) {
  if (highlights.length === 0) return null;
  return (
    <section aria-labelledby="highlights-heading" className="flex flex-col gap-4">
      <h2 id="highlights-heading" className={sectionHeading}>
        Highlights
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {highlights.map((text) => (
          <li
            key={text}
            className="flex flex-col items-start gap-3 rounded-card border border-gray-200 bg-white p-4"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-control bg-mist-light">
              <Star className="size-5 text-blue-dark" aria-hidden="true" />
            </span>
            <span className="font-semibold break-words text-primary">{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
