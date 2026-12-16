import { correction, generate } from "lean-qr";
import { toSvgPath } from "lean-qr/extras/svg";
import { cn } from "@/lib/utils";

/* The light border round the code that QR readers need (4 modules in the QR standard). */
const QUIET = 4;

type QrCodeProps = { code: string; className?: string };

/* A real, scannable QR code for the ticket code (Q-034), drawn as one SVG path so it stays sharp at
   any size. Medium error correction tolerates a scuffed screen. Dark on white; the accessible name
   includes the code (F5-AC3). */
export function QrCode({ code, className }: QrCodeProps) {
  const qr = generate(code, { minCorrectionLevel: correction.M });
  const full = qr.size + QUIET * 2;
  return (
    <svg
      role="img"
      aria-label={`QR code for ticket ${code}`}
      viewBox={`${String(-QUIET)} ${String(-QUIET)} ${String(full)} ${String(full)}`}
      shapeRendering="crispEdges"
      className={cn("aspect-square w-48 bg-white text-primary", className)}
    >
      <path d={toSvgPath(qr)} fill="currentColor" />
    </svg>
  );
}
