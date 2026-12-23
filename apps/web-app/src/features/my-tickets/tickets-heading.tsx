import { PeaksArt } from "@/features/my-tickets/peaks-art";

/* The page's h1 with the peaks on its right (#306), shared by the page and its error state. */
export function TicketsHeading() {
  return (
    <>
      <PeaksArt />
      <h1 className="relative font-heading text-4xl font-bold sm:text-5xl">My Tickets</h1>
    </>
  );
}
