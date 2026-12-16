import type { ReactNode } from "react";

type OverlayFrameProps = { children: ReactNode };

/* The dimmed backdrop and white card (mockups 05–07), for the loading and error states. */
export function OverlayFrame({ children }: OverlayFrameProps) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-primary px-4 py-10">
      <div className="w-full max-w-[960px] rounded-dialog bg-white p-6 md:p-10">{children}</div>
    </div>
  );
}
