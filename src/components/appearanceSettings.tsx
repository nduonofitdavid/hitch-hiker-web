import { Monitor, Moon, Palette, Sun } from "lucide-react";
import { useId } from "react";
import { useTheme } from "../hooks/useTheme";

const choices = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

const AppearanceSettings = () => {
  const id = useId();
  const { preference, setPreference } = useTheme();

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-divider bg-surface" aria-labelledby={`${id}-title`}>
      <div className="flex items-center gap-4 border-b border-divider p-5 tablet:p-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-teal-soft text-accent-teal"><Palette size={23} strokeWidth={1.5} aria-hidden="true" /></span>
        <div className="min-w-0"><h2 id={`${id}-title`} className="text-base font-semibold">Appearance</h2><p className="mt-1 text-xs leading-relaxed text-secondary-text">Choose how Hitch Hiker looks on this device.</p></div>
      </div>
      <div className="p-5 tablet:p-6">
        <fieldset className="grid grid-cols-3 gap-2 tablet:gap-3">
          <legend className="sr-only">Theme preference</legend>
          {choices.map(({ value, label, icon: Icon }) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" name={`${id}-theme`} value={value} checked={preference === value} onChange={() => setPreference(value)} className="peer sr-only" />
              <span className={`flex min-h-24 flex-col items-center justify-center gap-3 rounded-xl border text-xs font-medium transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-bus-route ${preference === value ? "border-primary bg-selected-item text-primary" : "border-divider text-secondary-text hover:bg-page"}`}>
                <Icon size={21} strokeWidth={1.7} aria-hidden="true" />{label}
              </span>
            </label>
          ))}
        </fieldset>
        <p className="mt-4 text-xs leading-relaxed text-secondary-text">System follows your device’s appearance automatically.</p>
      </div>
    </section>
  );
};

export default AppearanceSettings;
