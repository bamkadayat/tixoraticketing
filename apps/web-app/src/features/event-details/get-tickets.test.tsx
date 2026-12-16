import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { api } from "@/lib/api";
import { GetTickets } from "@/features/event-details/get-tickets";

describe("GetTickets", () => {
  it("F3-T2 Get tickets is disabled when sold out", async () => {
    const event = await api.getEvent("northern-lights-choir");
    expect(event.status).toBe("sold_out");
    render(<GetTickets event={event} />);

    expect(screen.queryByRole("link", { name: "Get tickets" })).toBeNull();
    const button = screen.getByRole("button", { name: "Get tickets", description: "Sold out" });
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });
});
