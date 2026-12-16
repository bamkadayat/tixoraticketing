import { tierAccent, type TierAccent } from "@/lib/format";

const backgrounds: Record<TierAccent, string> = {
  "blue-dark": "bg-blue-dark",
  amber: "bg-amber",
  primary: "bg-primary",
  sky: "bg-sky",
};

/* The tier's colored bar, in the fixed token order by tier position (Q-026). Decorative. */
export function AccentBar({ index }: { index: number }) {
  return (
    <span
      aria-hidden="true"
      className={`w-1 shrink-0 self-stretch rounded-full ${backgrounds[tierAccent(index)]}`}
    />
  );
}
