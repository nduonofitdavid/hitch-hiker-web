import { useEffect, useRef, useState } from "react";
import EndpointField from "./endpointField";
import type { FormEvent } from "react";
import { ArrowDownUp, ArrowRight, BusFront, CarFront, LoaderCircle, LocateFixed } from "lucide-react";
import { apiErrorMessage, planTrip } from "../common/transit";
import type { Endpoint, Place, PlannedTrip, TransitStop } from "../interfaces/transit";
import { saveTripOffline } from "../common/offline";
import { lookInSession } from "../common/session";
import useAuth from "../hooks/useAuth";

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
  const {setShowAuthScreen} = useAuth();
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
      if (!controller.signal.aborted) {
        onPlan(trip, origin, destination);
        const token = lookInSession('auth_token');
        if (!token) { setShowAuthScreen(true); return; }
        saveTripOffline(trip.trip_id, token);
      };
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
      <p className="text-[11px] leading-relaxed text-secondary-text">Choose each stop or place from the suggestions. Transit from a place or your location needs a verified walking connection; try known stops if one is unavailable. Finding a route adds it to your trips.</p>
      {error && <p role="alert" className="rounded-lg bg-error-bg p-3 text-xs leading-relaxed text-error-text">{error}</p>}
      <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-action px-4 text-sm font-semibold text-white hover:bg-action-hover disabled:cursor-not-allowed disabled:opacity-50" disabled={!origin || !destination || pending || locating}>{pending ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}{pending ? "Finding your route…" : "Find route"}</button>
    </fieldset>
  </form>;
};

export default Planner;
