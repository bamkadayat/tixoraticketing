/* The perforated divider in mockup 04: a dashed line with a notch punched into each side. The card
   clips the notches to half circles; they take the color behind the card (white on mobile, the dark
   hero from lg). */
export function TicketDivider() {
  const notch =
    "absolute top-1/2 size-5 -translate-y-1/2 rounded-full border border-gray-200 bg-white lg:border-primary lg:bg-primary";
  return (
    <div aria-hidden="true" className="relative -mx-6 h-5">
      <span className={`${notch} -left-2.5`} />
      <span className="absolute inset-x-5 top-1/2 border-t border-dashed border-gray-200" />
      <span className={`${notch} -right-2.5`} />
    </div>
  );
}
