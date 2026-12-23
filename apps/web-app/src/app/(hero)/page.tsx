import type { Metadata } from "next";
import { connection } from "next/server";
import { Hero } from "@/features/home/hero";
import { HowItWorks } from "@/features/home/how-it-works";
import { Newsletter } from "@/features/home/newsletter";
import { PopularCities } from "@/features/home/popular-cities";
import { PopularEvents } from "@/features/home/popular-events";

export const metadata: Metadata = { title: "Tixora – tickets for small venues in Norway" };

/* Rendered per request, not at build time: API_URL is only set when the app runs (B5). */
export default async function Page() {
  await connection();
  return (
    <>
      <Hero />
      <PopularEvents />
      <HowItWorks />
      <Newsletter />
      <PopularCities />
    </>
  );
}
