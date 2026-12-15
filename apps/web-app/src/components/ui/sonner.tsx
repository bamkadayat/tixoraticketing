"use client";

import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/* Light only (no dark mode). Toasts are flat: a 1px border, no depth effect. */
const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="light"
    className="toaster group"
    icons={{
      success: <CircleCheckIcon className="size-4" />,
      info: <InfoIcon className="size-4" />,
      warning: <TriangleAlertIcon className="size-4" />,
      error: <OctagonXIcon className="size-4" />,
      loading: <Loader2Icon className="size-4 animate-spin" />,
    }}
    toastOptions={{ classNames: { toast: "!shadow-none !border !border-border !rounded-card" } }}
    style={
      {
        "--normal-bg": "var(--color-white)",
        "--normal-text": "var(--color-primary)",
        "--normal-border": "var(--color-gray-200)",
        "--border-radius": "var(--radius-card)",
      } as React.CSSProperties
    }
    {...props}
  />
);

export { Toaster };
