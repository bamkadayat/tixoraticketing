import { useId } from "react";
import { Lock } from "lucide-react";

/* How payment works (mockup 06b, Q-043): Pay opens a card payment page in test mode, so the note gives
   the test card. It names no payment provider or wallet. */
export function PaymentNote() {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="font-heading text-xl font-bold">
        Payment
      </h2>
      <div className="flex gap-3 rounded-card bg-gray-50 p-4 md:p-5">
        <Lock className="mt-0.5 size-5 shrink-0 text-blue-dark" aria-hidden="true" />
        <div>
          <p className="font-bold">Test mode: no money is charged</p>
          <p className="text-muted">
            The next page asks for a card. Use the test card{" "}
            <span className="whitespace-nowrap">4242 4242 4242 4242</span>, any future date and any CVC.
          </p>
        </div>
      </div>
    </section>
  );
}
