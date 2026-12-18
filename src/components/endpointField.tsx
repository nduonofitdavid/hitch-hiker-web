import { useEffect, useId, useRef, useState } from "react";
import { BusFront, MapPin, X } from "lucide-react";
import type { Endpoint, Place, TransitStop } from "../interfaces/transit";

type EndpointFieldProps = {
  label: string;
  value: Endpoint | null;
  onChange: (endpoint: Endpoint | null) => void;
  stops: TransitStop[];
  places: Place[];
};

const EndpointField = ({ label, value, onChange, stops, places }: EndpointFieldProps) => {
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

  return <div ref={rootRef}>
    <label htmlFor={id} className="mb-2 block text-xs font-medium text-secondary-text">{label}</label>
    <div className="flex items-center gap-2 rounded-xl border border-divider bg-page px-3 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/10">
      <MapPin size={17} className={`shrink-0 ${value?.kind === "place" ? "text-accent-teal" : "text-secondary-text"}`} aria-hidden="true" />
      <input id={id} type="text" value={value?.name ?? query} onChange={(event) => { onChange(null); setQuery(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }} placeholder="Search stops or places" autoComplete="off" aria-controls={open ? `${id}-suggestions` : undefined} className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-input-outline focus-visible:outline-none tablet:text-sm" required />
      {(value || query) && <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full text-secondary-text hover:bg-divider/50" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => { onChange(null); setQuery(""); setOpen(true); }}><X size={14} aria-hidden="true" /></button>}
    </div>
    {open && <ul id={`${id}-suggestions`} aria-label={`${label} suggestions`} className="mt-2 max-h-[210px] overflow-y-auto rounded-xl border border-divider bg-surface">
      {matches.length ? matches.map((endpoint) => <li key={`${endpoint.kind}-${endpoint.id}`}><button type="button" className="flex min-h-14 w-full items-center gap-2.5 px-3 py-2 text-left text-xs hover:bg-page" onClick={() => { onChange(endpoint); setQuery(""); setOpen(false); }}>{endpoint.kind === "stop" ? <BusFront size={16} className="shrink-0 text-primary" aria-hidden="true" /> : <MapPin size={16} className="shrink-0 text-accent-teal" aria-hidden="true" />}<span><span className="block font-medium">{endpoint.name}</span><span className="mt-0.5 block text-[10px] text-secondary-text">{endpoint.kind === "stop" ? "Bus stop" : "Place"} · {endpoint.latitude.toFixed(4)}, {endpoint.longitude.toFixed(4)}</span></span></button></li>) : <li className="px-3 py-4 text-xs leading-relaxed text-secondary-text">No matches in the loaded catalogue. Load more stops or places to expand your search.</li>}
    </ul>}
  </div>;
};

export default EndpointField;
