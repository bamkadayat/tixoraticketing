import { notFound } from "next/navigation";
import { describe, expect, it, vi } from "vitest";
import { loadEvent } from "@/features/event-details/load-event";

/* Next.js shows the segment's not-found.tsx when notFound() throws; the spy throws the same way. */
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

describe("loadEvent", () => {
  it("F3-T4 unknown id shows Not Found", async () => {
    await expect(loadEvent("no-such-event")).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalledOnce();
  });
});
