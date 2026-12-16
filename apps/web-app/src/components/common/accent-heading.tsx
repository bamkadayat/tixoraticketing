import { cn } from "@/lib/utils";

type AccentHeadingProps = {
  as?: "h1" | "h2" | "h3";
  /* Words in light weight, before the bold ones. */
  light?: string;
  bold?: string;
  /* The one accent word or phrase: blue-dark on white, amber on dark (R-DESIGN-3). */
  accent: string;
  onDark?: boolean;
  /* Puts the accent on its own line, like "Find what's / happening in Norway" (mockup 01). */
  stacked?: boolean;
  /* Lets a section name itself after its heading with aria-labelledby. */
  id?: string;
  className?: string;
};

export function AccentHeading({
  as: Tag = "h2",
  light,
  bold,
  accent,
  onDark = false,
  stacked = false,
  id,
  className,
}: AccentHeadingProps) {
  return (
    <Tag
      id={id}
      className={cn("font-heading text-4xl md:text-5xl", onDark ? "text-white" : "text-primary", className)}
    >
      {light === undefined ? null : <span className="font-light">{light}</span>}
      {light === undefined ? null : " "}
      {bold === undefined ? null : <span className="font-bold">{bold}</span>}
      {bold === undefined ? null : " "}
      <span className={cn("font-bold", onDark ? "text-amber" : "text-blue-dark", stacked && "block")}>
        {accent}
      </span>
    </Tag>
  );
}
