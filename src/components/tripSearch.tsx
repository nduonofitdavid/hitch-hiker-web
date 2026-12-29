import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

import type { Feature } from "./featureDialog";
import useAuth from "../hooks/useAuth";

const fields = [
  { name: "origin", label: "From", placeholder: "Starting point" },
  { name: "destination", label: "To", placeholder: "Destination" },
] as const;

/*
 * Placeholder. The backend only plans trips for signed-in users, so this form
 * sends nothing yet: signed-in visitors go to the planner, everyone else is
 * told to sign in. Once guest search exists, request it from handleSubmit.
 */
const TripSearch = ({ onOpenFeature }: { onOpenFeature: (feature: Feature) => void }) => {
  const { user } = useAuth();
  const [showNotice, setShowNotice] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (user) onOpenFeature("planner");
    else setShowNotice(true);
  };

  return (
    <form
      id="plan"
      aria-label="Plan a trip"
      onSubmit={handleSubmit}
      className="grid w-full max-w-[640px] scroll-mt-28 grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-2.5 rounded-[28px] bg-white p-4 text-left text-midnight shadow-[0_24px_60px_rgba(10,18,48,.28)]"
    >
      {fields.map((field) => (
        <label
          key={field.name}
          className="flex flex-col gap-1.5 rounded-2xl bg-tint px-4 py-3 text-xs font-bold tracking-[.06em] uppercase focus-within:outline-2 focus-within:outline-hitch"
        >
          {field.label}
          <input
            type="text"
            name={field.name}
            autoComplete="off"
            placeholder={field.placeholder}
            className="w-full bg-transparent font-body text-base leading-[1.21] font-medium tracking-normal normal-case outline-none placeholder:font-body! placeholder:text-base! placeholder:font-medium! placeholder:text-midnight/60!"
          />
        </label>
      ))}

      <button
        type="submit"
        className="landing-button col-span-full min-h-14 gap-2.5 rounded-2xl bg-leaf text-[17px] font-bold text-white focus-visible:outline-leaf"
      >
        Find a route
        <ArrowRight size={18} strokeWidth={2.6} aria-hidden="true" />
      </button>

      <div role="status" className="col-span-full empty:hidden">
        {showNotice && (
          <p className="px-1 pt-1 text-sm leading-normal text-midnight/75">
            Searching without an account is coming soon. For now,{" "}
            <button
              type="button"
              onClick={() => onOpenFeature("planner")}
              className="font-semibold text-hitch underline underline-offset-4 hover:text-midnight"
            >
              sign in to plan this trip
            </button>
            .
          </p>
        )}
      </div>
    </form>
  );
};

export default TripSearch;
