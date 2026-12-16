import { sectionHeading } from "@/features/event-details/section-styles";

type AboutSectionProps = { description: string };

/* Left out when the organizer wrote no description. */
export function AboutSection({ description }: AboutSectionProps) {
  if (description.trim() === "") return null;
  return (
    <section aria-labelledby="about-heading" className="flex flex-col gap-3">
      <h2 id="about-heading" className={sectionHeading}>
        About this event
      </h2>
      <p className="max-w-prose text-lg whitespace-pre-line">{description}</p>
    </section>
  );
}
