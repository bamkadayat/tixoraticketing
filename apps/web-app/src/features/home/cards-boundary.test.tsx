import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CardsBoundary } from "@/features/home/cards-boundary";

function FailingCards(): never {
  throw new Error("Forced error (mockError=1)");
}

describe("CardsBoundary", () => {
  it("F1-T4 error state shows Retry", () => {
    /* React logs every caught render error; keep the test output clean. */
    const logError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <CardsBoundary>
        <FailingCards />
      </CardsBoundary>,
    );
    expect(screen.getByRole("alert")).toBeDefined();
    expect(screen.getByRole("button", { name: "Try again" })).toBeDefined();
    logError.mockRestore();
  });
});
