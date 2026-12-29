import { useEffect, useId, useRef, useState } from "react";
import { BusFront, MapPin, X } from "lucide-react";
import IconTile from "./iconTile";
import type { Endpoint, Place, TransitStop } from "../interfaces/transit";

type EndpointFieldProps = {
  label: string;
  placeholder: string;
  /** The mark beside the field: a green ring where the trip starts, a red pin where it ends. */
  marker: "start" | "end";
  value: Endpoint | null;
  onChange: (endpoint: Endpoint | null) => void;
  stops: TransitStop[];
  places: Place[];
};

const EndpointField = ({ label, placeholder, marker, value, onChange, stops, places }: EndpointFieldProps) => {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const endpoints: Endpoint[] = [...stops.map((stop) => ({ ...stop, kind: "stop" as const })), ...places.map((place) => ({ ...place, kind: "place" as const }))];
  const matches = endpoints.filter((endpoint) => value || endpoint.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6);

  return <div ref={rootRef} className="relative flex min-h-11 items-center">
    <span className="grid w-[18px] shrink-0 place-items-center" aria-hidden="true">{marker === "start" ? <span className="size-3 rounded-full border-[3.5px] border-accent-green" /> : <MapPin size={18} className="text-accent-red" />}</span>
    <label htmlFor={id} className="sr-only">{label}</label>
    <input id={id} type="text" value={value?.name ?? query} onChange={(event) => { onChange(null); setQuery(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }} placeholder={placeholder} autoComplete="off" aria-controls={open ? `${id}-suggestions` : undefined} className="ml-3 min-h-11 w-full min-w-0 flex-1 truncate bg-transparent text-base font-medium outline-none placeholder:text-sm! placeholder:text-secondary-text! focus-visible:outline-none tablet:text-sm" required />
    {(value || query) && <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full text-secondary-text hover:bg-divider/60" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => { onChange(null); setQuery(""); setOpen(true); }}><X size={14} aria-hidden="true" /></button>}
    {open && <ul id={`${id}-suggestions`} aria-label={`${label} suggestions`} className="absolute top-full -right-10 left-0 z-20 max-h-[260px] overflow-y-auto rounded-2xl bg-card p-1.5 shadow-[0_12px_32px_rgba(10,18,48,.24)] scrollbar-none">
      {matches.length ? matches.map((endpoint) => <li key={`${endpoint.kind}-${endpoint.id}`}><button type="button" className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-field focus-visible:-outline-offset-2" onClick={() => { onChange(endpoint); setQuery(""); setOpen(false); }}><IconTile icon={endpoint.kind === "stop" ? BusFront : MapPin} /><span className="min-w-0"><span className="block text-sm leading-[19px] font-medium">{endpoint.name}</span><span className="block text-xs leading-4 text-secondary-text">{endpoint.kind === "stop" ? "Bus stop" : "Place"} · {endpoint.latitude.toFixed(4)}, {endpoint.longitude.toFixed(4)}</span></span></button></li>) : <li className="px-3 py-4 text-sm leading-relaxed text-secondary-text">No matches in the loaded catalogue. Load more stops or places to expand your search.</li>}
    </ul>}
  </div>;
};

export default EndpointField;
