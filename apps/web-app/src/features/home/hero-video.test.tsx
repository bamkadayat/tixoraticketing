import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroVideo } from "@/features/home/hero-video";

function setVisitor({ reduceMotion, saveData }: { reduceMotion: boolean; saveData: boolean }) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduceMotion && query === "(prefers-reduced-motion: reduce)",
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  Object.defineProperty(navigator, "connection", { value: { saveData }, configurable: true });
}

describe("HeroVideo", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("F1-T5 reduced motion or Save-Data renders the photo and no video", () => {
    /* A <video> has no role, so the container is queried: no element means no source is ever fetched. */
    setVisitor({ reduceMotion: true, saveData: false });
    const reduced = render(<HeroVideo />);
    expect(reduced.container.querySelector("video")).toBeNull();
    reduced.unmount();

    setVisitor({ reduceMotion: false, saveData: true });
    const saving = render(<HeroVideo />);
    expect(saving.container.querySelector("video")).toBeNull();
    saving.unmount();

    setVisitor({ reduceMotion: false, saveData: false });
    expect(render(<HeroVideo />).container.querySelector("video")).not.toBeNull();
  });
});
