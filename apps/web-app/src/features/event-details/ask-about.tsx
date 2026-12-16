import { Sparkles } from "lucide-react";
import type { Venue } from "@tixora/shared";
import { EXAMPLE_QUESTION, exampleAnswer } from "@/features/event-details/example-answer";
import { sectionCard, sectionHeading } from "@/features/event-details/section-styles";

type AskAboutProps = { venue: Venue };

const NOTE_ID = "ask-coming-soon";
const focus =
  "outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid";

/* "Ask about this event", UI only until M7. The conversation is visibly marked as an example, so it
   can't pass for a real answer. The field and button use aria-disabled instead of disabled: they stay
   in the tab order and screen readers hear "Coming soon" as their description. Nothing handles them,
   so they do nothing. */
export function AskAbout({ venue }: AskAboutProps) {
  return (
    <section aria-labelledby="ask-heading" className={sectionCard}>
      <h2 id="ask-heading" className={`flex items-center gap-2 ${sectionHeading}`}>
        <Sparkles className="size-5 text-blue-dark" aria-hidden="true" />
        Ask about this event
      </h2>
      <figure className="flex flex-col gap-3">
        <figcaption className="text-sm text-muted">
          <span className="mr-2 rounded-control bg-mist-light px-2 py-0.5 font-semibold text-primary">
            Example
          </span>
          How answers will look. The assistant is coming soon.
        </figcaption>
        <p className="max-w-[90%] self-end rounded-control bg-primary px-4 py-2 text-white">
          <span className="sr-only">Example question: </span>
          {EXAMPLE_QUESTION}
        </p>
        <div className="flex max-w-[90%] flex-col gap-2 rounded-card border border-gray-200 p-4">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase">Example answer</p>
          <p>{exampleAnswer(venue)}</p>
          <p className="text-sm text-muted">Source: organizer&apos;s event info · Accessibility</p>
        </div>
      </figure>
      <div className="flex flex-col gap-2">
        <label htmlFor="ask-question" className="text-sm font-semibold">
          Your question
        </label>
        <div className="flex gap-2">
          <input
            id="ask-question"
            type="text"
            readOnly
            aria-disabled="true"
            aria-describedby={NOTE_ID}
            placeholder="Ask about doors, age limit, refunds…"
            className={`h-12 min-w-0 flex-1 cursor-not-allowed rounded-control border border-gray-400 bg-gray-50 px-4 text-muted placeholder:text-muted ${focus}`}
          />
          <button
            type="button"
            aria-disabled="true"
            aria-describedby={NOTE_ID}
            className={`h-12 cursor-not-allowed rounded-control border border-gray-200 bg-gray-50 px-5 font-semibold text-muted ${focus}`}
          >
            Ask
          </button>
        </div>
        <p id={NOTE_ID} className="text-sm text-muted">
          Coming soon: you can ask questions here later. Until then, check the details on this page.
        </p>
      </div>
    </section>
  );
}
