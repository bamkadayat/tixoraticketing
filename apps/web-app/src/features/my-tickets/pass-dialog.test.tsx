import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import type { Ticket } from "@tixora/shared";
import { PassDialog } from "@/features/my-tickets/pass-dialog";

const ticket = (n: number): Ticket => ({
  id: `TX-48203-${String(n)}`,
  orderId: "TX-48203",
  code: `TX-K7PQ-0${String(n)}`,
  tierName: "Festival pass",
  holderName: "Ingrid Solberg",
  status: "valid",
});

it("F5-T2 opens the pass dialog, cycles tickets and closes", async () => {
  const user = userEvent.setup();
  render(<PassDialog eventTitle="Winter Light Festival" tickets={[ticket(1), ticket(2), ticket(3)]} />);
  const trigger = screen.getByRole("button", { name: "View tickets: Winter Light Festival" });
  const showing = (n: number) => {
    screen.getByText(`Ticket ${String(n)} of 3`);
    screen.getByText(`TX-K7PQ-0${String(n)}`);
    screen.getByRole("img", { name: `QR code for ticket TX-K7PQ-0${String(n)}` });
  };

  await user.click(trigger);
  screen.getByRole("dialog", { name: "Winter Light Festival" });
  showing(1);
  const next = screen.getByRole("button", { name: "Next ticket" });
  await user.click(next);
  showing(2);
  await user.click(next);
  showing(3);
  await user.click(next);
  showing(1);
  await user.click(screen.getByRole("button", { name: "Previous ticket" }));
  showing(3);

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  await waitFor(() => {
    expect(document.activeElement).toBe(trigger);
  });
});
