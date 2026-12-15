import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tixora – tickets for small venues in Norway" };

/* Route stub (F0 task 10). F1 replaces it; the padding clears the floating navbar. */
export default function Page() {
  return (
    <div className="mx-auto max-w-[1180px] px-6 pt-32">
      <h1 className="font-heading text-4xl font-bold">Home</h1>
    </div>
  );
}
