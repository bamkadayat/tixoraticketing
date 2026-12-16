import type { Metadata } from "next";
import { CheckoutOverlay } from "@/features/checkout/checkout-overlay";
import { loadCheckout } from "@/features/checkout/load-checkout";

export const metadata: Metadata = { title: "Checkout – Tixora" };

export default async function Page({ params, searchParams }: PageProps<"/events/[slug]/checkout">) {
  const { event, step, hold } = await loadCheckout((await params).slug, await searchParams);
  return <CheckoutOverlay eventHref={`/events/${event.slug}`} step={step} holdId={hold?.id ?? null} />;
}
