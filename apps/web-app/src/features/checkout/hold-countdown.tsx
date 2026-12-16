import { useState } from "react";
import { Clock } from "lucide-react";

const marks = [
  { at: 0, text: "Time is up. Your tickets were released." },
  { at: 120, text: "2 minutes left to pay" },
  { at: 300, text: "5 minutes left to pay" },
];

/* The index of the last mark passed: 3 above 5:00, 2 down to 2:00, 1 down to 0:01, 0 at 0. */
const stageOf = (seconds: number) => {
  const index = marks.findIndex((mark) => seconds <= mark.at);
  return index === -1 ? marks.length : index;
};
const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/* "Tickets held for mm:ss" and what happens at 0 (F4-AC4, Q-025). The visible clock ticks every
   second; the polite status beside it changes only when the time crosses 5:00, 2:00 and 0, so screen
   readers hear just those.
   The stage at first render is never announced: a refresh at 3:00 left doesn't say "5 minutes". */
export function HoldCountdown({ seconds }: { seconds: number | null }) {
  const stage = seconds === null ? null : stageOf(seconds);
  const [start, setStart] = useState<number | null>(null);
  if (start === null && stage !== null) setStart(stage);
  const crossed = start !== null && stage !== null && stage < start;

  return (
    <div className="rounded-control bg-warning-soft px-4 py-3 text-warning">
      <p className="flex items-center gap-2 font-bold">
        <Clock className="size-4 shrink-0" aria-hidden="true" />
        <span>
          Tickets held for{" "}
          <span className="font-heading tabular-nums">{seconds === null ? "--:--" : clock(seconds)}</span>
        </span>
      </p>
      <p className="mt-1 pl-6 text-sm">Pay before the time runs out, or they go back on sale.</p>
      <p role="status" className="sr-only">
        {crossed ? marks[stage]?.text : ""}
      </p>
    </div>
  );
}
