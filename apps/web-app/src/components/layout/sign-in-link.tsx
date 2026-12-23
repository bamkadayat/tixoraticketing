"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { signInHref } from "./account";

const style =
  "inline-flex h-11 items-center rounded-control bg-primary px-5 text-base font-semibold text-white";

type SignInWithQueryProps = { pathname: string };

function SignInWithQuery({ pathname }: SignInWithQueryProps) {
  const search = useSearchParams().toString();
  return (
    <Link href={signInHref(pathname, search)} className={style}>
      Sign in
    </Link>
  );
}

/* 44 px tall, solid primary with white text. Reading the query needs Suspense on prerendered pages;
   until then the path alone is the way back. */
export function SignInLink() {
  const pathname = usePathname();
  return (
    <Suspense
      fallback={
        <Link href={signInHref(pathname, "")} className={style}>
          Sign in
        </Link>
      }
    >
      <SignInWithQuery pathname={pathname} />
    </Suspense>
  );
}
