import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

type QuantityStepperProps = {
  /* What is counted, e.g. "Standard tickets"; used in the button names. */
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  disabled?: boolean;
};

type StepButtonProps = { name: string; off: boolean; onPress: () => void; children: React.ReactNode };

/* At a limit the button is aria-disabled, not disabled: a disabled button drops keyboard focus to the
   page, and the user loses their place. */
function StepButton({ name, off, onPress, children }: StepButtonProps) {
  return (
    <Button
      variant="outline"
      size="icon"
      className="size-10 rounded-full border-gray-400 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      aria-label={name}
      aria-disabled={off}
      onClick={() => {
        if (!off) onPress();
      }}
    >
      {children}
    </Button>
  );
}

/* − 2 + control for ticket tiers in checkout (F4). The count is announced politely when it changes.
   `disabled` (e.g. a sold-out tier) turns the whole control off. */
export function QuantityStepper({
  label,
  value,
  onChange,
  min = 0,
  max,
  disabled = false,
}: QuantityStepperProps) {
  return (
    <fieldset disabled={disabled} aria-label={label} className="inline-flex items-center gap-3">
      <StepButton
        name={`Remove one: ${label}`}
        off={value <= min}
        onPress={() => {
          onChange(value - 1);
        }}
      >
        <Minus aria-hidden="true" />
      </StepButton>
      <output aria-live="polite" className="min-w-6 text-center font-heading text-lg font-bold tabular-nums">
        {value}
      </output>
      <StepButton
        name={`Add one: ${label}`}
        off={value >= max}
        onPress={() => {
          onChange(value + 1);
        }}
      >
        <Plus aria-hidden="true" />
      </StepButton>
    </fieldset>
  );
}
