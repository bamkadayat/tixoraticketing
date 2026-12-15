import type { Metadata } from "next";
import { Hero } from "@/features/home/hero";
import { PopularEvents } from "@/features/home/popular-events";

export const metadata: Metadata = { title: "Tixora – tickets for small venues in Norway" };

export default function Page() {
  return (
    <>
      <Hero />
      <PopularEvents />
    </>
  );
}
