"use client";

import { useRef, useState } from "react";
import { Slider } from "radix-ui";
import { formatMoney } from "@/lib/format";
import { legendClass } from "@/features/explore/filter-classes";
import { MaxPriceSelect } from "@/features/explore/max-price-select";

type PriceSliderProps = {
  /* The URL's maxPrice in øre. */
  value: number | undefined;
  /* Applies the form at once when the handle is let go (desktop sidebar). */
  submitOnCommit: boolean;
};

/* In NOK: 100 to 1 000 in steps of 100, so every former option (200, 300, 500, 1 000) is a step, and
   one step more for "any price". */
const STEP = 100;
const TOP = 1000;
const ANY = TOP + STEP;

const nok = (amount: number) => formatMoney({ amount, currency: "NOK" });
const toPosition = (value: number | undefined) =>
  value === undefined ? ANY : Math.min(TOP, Math.max(STEP, Math.round(value / 100 / STEP) * STEP));
const toParam = (position: number) => (position === ANY ? "" : String(position * 100));
const describe = (param: string) => `${nok(0)} – ${param === "" ? `${nok(TOP * 100)}+` : nok(Number(param))}`;

/* The maximum price as a slider (radix). The URL value goes in a hidden field; one that is not a step
   is kept until the handle moves. Without JavaScript the slider can't move, so a select stands in. */
export function PriceSlider({ value, submitOnCommit }: PriceSliderProps) {
  const input = useRef<HTMLInputElement>(null);
  const fromUrl = value === undefined ? "" : String(value);
  const [draft, setDraft] = useState({ fromUrl, param: fromUrl });
  const param = draft.fromUrl === fromUrl ? draft.param : fromUrl;
  const text = describe(param);
  return (
    <div className="grid gap-3">
      <p className={legendClass}>Price</p>
      <noscript>
        <MaxPriceSelect value={value} />
      </noscript>
      <input ref={input} type="hidden" name="maxPrice" value={param} />
      {/* The slider's own hidden input reports every step; only the commit applies the form. */}
      <div
        onChange={(event) => {
          event.stopPropagation();
        }}
      >
        <Slider.Root
          min={STEP}
          max={ANY}
          step={STEP}
          value={[param === "" ? ANY : toPosition(Number(param))]}
          onValueChange={([position = ANY]) => {
            setDraft({ fromUrl, param: toParam(position) });
          }}
          onValueCommit={([position = ANY]) => {
            if (!submitOnCommit || input.current === null) return;
            input.current.value = toParam(position);
            input.current.form?.requestSubmit();
          }}
          className="relative flex h-6 touch-none items-center select-none"
        >
          <Slider.Track className="relative h-1.5 grow rounded-full bg-gray-200">
            <Slider.Range className="absolute h-full rounded-full bg-action" />
          </Slider.Track>
          <Slider.Thumb
            aria-label="Maximum price"
            aria-valuetext={param === "" ? "Any price" : `Up to ${nok(Number(param))}`}
            className="block size-6 rounded-full border-2 border-gray-400 bg-white outline-none focus-visible:ring-3 focus-visible:ring-ring"
          />
        </Slider.Root>
      </div>
      <p className="text-base text-primary">{text}</p>
    </div>
  );
}
