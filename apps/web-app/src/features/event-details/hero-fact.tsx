import type { LucideIcon } from "lucide-react";

type HeroFactProps = { icon: LucideIcon; children: React.ReactNode; detail: string };

/* One fact in the hero (mockup 04): an icon tile, a bold first line and a lighter second line. */
export function HeroFact({ icon: Icon, children, detail }: HeroFactProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-control bg-leaf">
        <Icon className="size-5 text-sky" aria-hidden="true" />
      </span>
      <p className="flex flex-col">
        <span className="font-semibold text-white">{children}</span>
        <span className="text-sm text-mist-light">{detail}</span>
      </p>
    </div>
  );
}
