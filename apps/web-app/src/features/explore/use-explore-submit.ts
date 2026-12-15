import type { SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { exploreHref, parseExploreUrl } from "@/features/explore/explore-url";

/* Submits an Explore form as a clean URL: empty fields are left out. "replace" keeps filter changes out
   of the history (arrow keys in a radio group change the value at every step) and keeps the scroll.
   The pressed submit button's value is sent too, as a browser does without JavaScript. */
export function useExploreSubmit(mode: "push" | "replace", onDone?: () => void) {
  const router = useRouter();
  return (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = [...new FormData(event.currentTarget, event.submitter)].filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    );
    const href = exploreHref(parseExploreUrl(Object.fromEntries(values)));
    if (mode === "replace") router.replace(href, { scroll: false });
    else router.push(href);
    onDone?.();
  };
}
