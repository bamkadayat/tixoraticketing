import { MouseIcon } from "lucide-react";

/* Decorative only (no link): the popular events follow right below. */
export function ScrollHint() {
  return (
    <div aria-hidden className="flex flex-col items-center gap-1 text-sm text-white">
      <MouseIcon className="size-7" strokeWidth={1.5} />
      Scroll down
    </div>
  );
}
