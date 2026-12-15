import { AccentHeading } from "@/components/common/accent-heading";

const steps = [
  {
    title: "Discover",
    text: "Browse a grid, a list or a calendar, and filter by date, area, price and accessibility.",
  },
  {
    title: "Book",
    text: "Three quick steps. Your tickets are held while you pay, so nobody else can take them.",
  },
  { title: "Experience", text: "Show your QR pass at the door. One scan and you're in." },
];

/* Mockup 01. The <ol> gives the order to screen readers, so the big 01–03 numbers are hidden from them. */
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
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-card border border-gray-200 bg-white p-6">
              <span aria-hidden="true" className="font-heading text-4xl font-bold text-blue-dark">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-heading text-xl font-bold text-primary">{step.title}</h3>
              <p className="mt-2 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
