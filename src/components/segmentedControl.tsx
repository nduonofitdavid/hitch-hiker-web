import type { LucideIcon } from "lucide-react";

type SegmentedControlProps<T extends string | number> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string; icon?: LucideIcon }[];
  onChange: (value: T) => void;
};

const SegmentedControl = <T extends string | number>({ label, value, options, onChange }: SegmentedControlProps<T>) => (
  <div className="flex rounded-[22px] bg-track p-1" role="group" aria-label={label}>
    {options.map(({ value: option, label: text, icon: Icon }) => (
      <button
        key={option}
        type="button"
        aria-pressed={option === value}
        className={`flex min-h-9 flex-1 items-center justify-center gap-2 rounded-[18px] px-3 text-[13px] font-semibold transition-colors ${option === value ? "bg-tab text-main-text shadow-[0_1px_4px_rgba(10,18,48,.12)]" : "text-secondary-text hover:text-main-text"}`}
        onClick={() => { if (option !== value) onChange(option); }}
      >
        {Icon && <Icon size={17} aria-hidden="true" />}
        {text}
      </button>
    ))}
  </div>
);

export default SegmentedControl;
