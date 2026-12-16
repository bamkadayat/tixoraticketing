import type { ReactNode } from "react";
import { CheckoutHeader, type CheckoutHeaderProps } from "@/features/checkout/checkout-header";

type CheckoutFrameProps = CheckoutHeaderProps & { children: ReactNode };

/* Checkout is a normal page (Q-042): the slim header and the skip link's main, no site navbar or
   footer. The page, loading, error and not-found states all render inside it. */
export function CheckoutFrame({ children, ...header }: CheckoutFrameProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <CheckoutHeader {...header} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1180px] flex-1 px-4 pt-8 pb-16 focus:outline-none md:px-6 md:pt-12"
      >
        {children}
      </main>
    </div>
  );
}
