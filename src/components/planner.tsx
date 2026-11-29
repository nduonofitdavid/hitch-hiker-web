import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowDownUp, ArrowRight, BusFront, CarFront, LoaderCircle, LocateFixed, MapPin, X } from "lucide-react";
import { apiErrorMessage, planTrip } from "../common/transit";
import type { Endpoint, Place, PlannedTrip, TransitStop } from "../interfaces/transit";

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
      <MapPin size={17} className="shrink-0 text-secondary-text" aria-hidden="true" />
      <input id={id} type="text" value={value?.name ?? query} onChange={(event) => { onChange(null); setQuery(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }} placeholder="Search stops or places" autoComplete="off" aria-controls={open ? `${id}-suggestions` : undefined} className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-input-outline focus-visible:outline-none tablet:text-sm" required />
      {(value || query) && <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full text-secondary-text hover:bg-divider/50" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => { onChange(null); setQuery(""); setOpen(true); }}><X size={14} aria-hidden="true" /></button>}
    </div>
    {open && <ul id={`${id}-suggestions`} aria-label={`${label} suggestions`} className="mt-2 max-h-[210px] overflow-y-auto rounded-xl border border-divider bg-surface">
      {matches.length ? matches.map((endpoint) => <li key={`${endpoint.kind}-${endpoint.id}`}><button type="button" className="flex min-h-14 w-full items-center gap-2.5 px-3 py-2 text-left text-xs hover:bg-page" onClick={() => { onChange(endpoint); setQuery(""); setOpen(false); }}>{endpoint.kind === "stop" ? <BusFront size={16} className="shrink-0 text-primary" aria-hidden="true" /> : <MapPin size={16} className="shrink-0 text-primary" aria-hidden="true" />}<span><span className="block font-medium">{endpoint.name}</span><span className="mt-0.5 block text-[10px] text-secondary-text">{endpoint.kind === "stop" ? "Bus stop" : "Place"} · {endpoint.latitude.toFixed(4)}, {endpoint.longitude.toFixed(4)}</span></span></button></li>) : <li className="px-3 py-4 text-xs leading-relaxed text-secondary-text">No matches in the loaded catalogue. Load more stops or places to expand your search.</li>}
    </ul>}
  </div>;
};

type PlannerProps = {
  stops: TransitStop[];
  places: Place[];
  initialOrigin?: Endpoint | null;
  initialDestination?: Endpoint | null;
  onPlan: (trip: PlannedTrip, origin: Endpoint, destination: Endpoint) => void;
};

const Planner = ({ stops, places, initialOrigin = null, initialDestination = null, onPlan }: PlannerProps) => {
  const [origin, setOrigin] = useState<Endpoint | null>(initialOrigin);
  const [destination, setDestination] = useState<Endpoint | null>(initialDestination);
  const [mode, setMode] = useState<"transit" | "car">("transit");
  const [preference, setPreference] = useState<0 | 1>(0);
  const [pending, setPending] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => () => requestRef.current?.abort(), []);

  const locate = () => {
    if (!navigator.geolocation) { setError("Location isn’t available in this browser."); return; }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setOrigin({ kind: "location", name: "My location", latitude: coords.latitude, longitude: coords.longitude });
      setLocating(false);
    }, () => { setError("We couldn’t access your location. Choose a starting stop instead."); setLocating(false); }, { timeout: 10000 });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!origin || !destination || pending) return;
    if (origin.latitude === destination.latitude && origin.longitude === destination.longitude) { setError("Choose a different destination."); return; }
    const controller = new AbortController();
    requestRef.current = controller;
    setPending(true);
    setError("");
    try {
      const trip = await planTrip(origin, destination, mode, preference, controller.signal);
      if (!controller.signal.aborted) onPlan(trip, origin, destination);
    } catch (error) {
      if (!controller.signal.aborted) setError(apiErrorMessage(error));
    } finally { if (!controller.signal.aborted) setPending(false); }
  };

  return <form onSubmit={submit} className="px-5 py-5 tablet:px-6">
    <h2 className="text-xl font-semibold tracking-[-0.04em]">Plan your journey</h2>
    <p className="mt-1.5 text-xs leading-relaxed text-secondary-text">Choose a starting point and where you want to go.</p>
    <fieldset disabled={pending} className="mt-5 space-y-4 disabled:opacity-70">
      <div className="flex gap-2 rounded-xl bg-page p-1" aria-label="Travel mode">
        {([{ value: "transit", label: "Transit", icon: BusFront }, { value: "car", label: "Car", icon: CarFront }] as const).map(({ value, label, icon: Icon }) => <button type="button" key={value} aria-pressed={mode === value} className={`flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg text-xs font-medium ${mode === value ? "bg-surface text-primary shadow-xs" : "text-secondary-text"}`} onClick={() => setMode(value)}><Icon size={16} aria-hidden="true" />{label}</button>)}
      </div>
      <EndpointField label="Starting point" value={origin} onChange={setOrigin} stops={stops} places={places} />
      <div className="flex items-center justify-between gap-2">
        <button type="button" className="inline-flex min-h-8 items-center gap-1.5 text-[11px] font-medium text-primary" disabled={locating} onClick={locate}>{locating ? <LoaderCircle size={14} className="animate-spin" aria-hidden="true" /> : <LocateFixed size={14} aria-hidden="true" />}Use my location</button>
        <button type="button" className="inline-flex min-h-8 items-center gap-1.5 text-[11px] text-secondary-text" aria-label="Swap starting point and destination" onClick={() => { setOrigin(destination); setDestination(origin); }}><ArrowDownUp size={14} aria-hidden="true" />Swap</button>
      </div>
      <EndpointField label="Destination" value={destination} onChange={setDestination} stops={stops} places={places} />
      {mode === "transit" && <label className="block text-xs font-medium text-secondary-text">Prefer<select className="mt-2 min-h-11 w-full rounded-xl border border-divider bg-page px-3 text-sm text-main-text" value={preference} onChange={(event) => setPreference(Number(event.target.value) as 0 | 1)}><option value={0}>Lowest fare</option><option value={1}>Shortest time</option></select></label>}
      <p className="text-[11px] leading-relaxed text-secondary-text">Choose each stop or place from the suggestions. Finding a route adds it to your trips.</p>
      {error && <p role="alert" className="rounded-lg bg-[#FAF2EF] p-3 text-xs leading-relaxed text-[#914A3B]">{error}</p>}
      <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50" disabled={!origin || !destination || pending || locating}>{pending ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}{pending ? "Finding your route…" : "Find route"}</button>
    </fieldset>
  </form>;
};

export default Planner;
