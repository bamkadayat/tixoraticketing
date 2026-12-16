import { useId } from "react";
import { Lock } from "lucide-react";

/* How payment works in this milestone (mockup 06b): the mock confirms the order without a card. It
   names no payment provider or wallet until one exists (M4). */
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
            This demo confirms your order without a card. Card payment comes later.
          </p>
        </div>
      </div>
    </section>
  );
}
