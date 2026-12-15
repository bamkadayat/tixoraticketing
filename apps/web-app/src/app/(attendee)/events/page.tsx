import type { Metadata } from "next";
import { ExplorePage } from "@/features/explore/explore-page";
import { parseExploreUrl } from "@/features/explore/explore-url";

export const metadata: Metadata = { title: "Explore – Tixora" };

export default async function Page({ searchParams }: PageProps<"/events">) {
  return <ExplorePage filters={parseExploreUrl(await searchParams)} />;
}
