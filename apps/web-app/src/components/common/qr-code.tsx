import { cn } from "@/lib/utils";

const SIZE = 25;
const QUIET = 2;

/* FNV-1a: turns the code into a number, so the same code always gives the same pattern. */
function seedOf(code: string): number {
  let hash = 2166136261;
  for (const char of code) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

/* xorshift32: a small seeded random sequence. */
function randomBits(seed: number): () => boolean {
  let state = seed || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state & 1) === 1;
  };
}

/* The three 7×7 corner squares every QR code has, plus the light ring round them. */
function finderAt(x: number, y: number): boolean | null {
  for (const [fx, fy] of [
    [0, 0],
    [SIZE - 7, 0],
    [0, SIZE - 7],
  ] as const) {
    const dx = x - fx;
    const dy = y - fy;
    if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
      const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
      return ring === 3 || ring <= 1;
    }
  }
  return null;
}

/* One SVG path for all dark modules, so the DOM stays small. */
function pathOf(code: string): string {
  const next = randomBits(seedOf(code));
  let d = "";
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const dark = finderAt(x, y) ?? next();
      if (dark) d += `M${String(x + QUIET)} ${String(y + QUIET)}h1v1h-1z`;
    }
  }
  return d;
}

type QrCodeProps = { code: string; className?: string };

/* A placeholder pattern drawn from the ticket code (F0 task 9); it is not a scannable QR code yet.
   Dark on white, sharp at any size; the accessible name includes the code (F5-AC3). */
export function QrCode({ code, className }: QrCodeProps) {
  const full = SIZE + QUIET * 2;
  return (
    <svg
      role="img"
      aria-label={`QR code for ticket ${code}`}
      viewBox={`0 0 ${String(full)} ${String(full)}`}
      shapeRendering="crispEdges"
      className={cn("aspect-square w-48 bg-white text-primary", className)}
    >
      <path d={pathOf(code)} fill="currentColor" />
    </svg>
  );
}
