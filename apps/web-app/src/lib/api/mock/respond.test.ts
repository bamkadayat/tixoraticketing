import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "../error.ts";
import { respond } from "./respond.ts";

describe("mock API", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("F0-T4 returns an error when mockError is set", async () => {
    vi.stubGlobal("window", { location: { search: "?mockError=1" } });
    const call = respond(() => "data");
    const failed = expect(call).rejects.toMatchObject({ error: { code: "CONFLICT" } });
    await vi.advanceTimersByTimeAsync(800);
    await failed;
    await expect(call).rejects.toBeInstanceOf(ApiRequestError);
  });
});
