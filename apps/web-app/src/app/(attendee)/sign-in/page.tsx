import type { Metadata } from "next";
import { SignInPage } from "@/features/sign-in/sign-in-page";

export const metadata: Metadata = { title: "Sign in – Tixora" };

export default async function Page({ searchParams }: PageProps<"/sign-in">) {
  const { next, error } = await searchParams;
  return <SignInPage next={next} error={error} />;
}
