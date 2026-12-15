import type { Metadata } from "next";
import { Hero } from "@/features/home/hero";

export const metadata: Metadata = { title: "Tixora – tickets for small venues in Norway" };

export default function Page() {
  return <Hero />;
}
