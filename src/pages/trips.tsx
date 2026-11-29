import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { apiErrorMessage, listTrips } from "../common/transit";
import { formatDistance, formatDuration, formatFare, tripLabel } from "../common/format";
import type { StoredTrip } from "../interfaces/transit";
import { useCatalogue } from "../hooks/useCatalogue";
import { useDesktop } from "../hooks/useDesktop";
import JourneyDetails from "../components/journeyDetails";
import RequestState from "../components/requestState";

const MapView = lazy(() => import("../components/map"));
const PAGE_SIZE = 20;
const displayDate = (value: string) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));

const Trips = () => {
  const { stops, places } = useCatalogue();
  const desktop = useDesktop();
  const [trips, setTrips] = useState<StoredTrip[]>([]);
  const [selected, setSelected] = useState<StoredTrip | null>(null);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ startDate: "", endDate: "" });
  const cacheRef = useRef(new Map<string, StoredTrip[]>());

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const key = JSON.stringify([page, filters]);
        const result = cacheRef.current.get(key) ?? await listTrips({ offset: page * PAGE_SIZE, limit: PAGE_SIZE + 1, ...filters }, controller.signal);
        if (controller.signal.aborted) return;
        cacheRef.current.set(key, result);
        setTrips(result.slice(0, PAGE_SIZE));
        setHasNext(result.length > PAGE_SIZE);
      } catch (error) {
        if (!controller.signal.aborted) setError(apiErrorMessage(error));
      } finally { if (!controller.signal.aborted) setLoading(false); }
    };
    void load();
    return () => controller.abort();
  }, [page, filters, revision]);

  const applyDates = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const startDate = String(data.get("startDate") ?? "");
    const endDate = String(data.get("endDate") ?? "");
    if (startDate && endDate && startDate > endDate) {
      const input = event.currentTarget.elements.namedItem("endDate") as HTMLInputElement;
      input.setCustomValidity("Choose an end date on or after the start date.");
      input.reportValidity();
      return;
    }
    setFilters({ startDate, endDate });
    setPage(0);
    setSelected(null);
  };

  const completed = () => {
    if (!selected) return;
    const update = (trip: StoredTrip): StoredTrip => trip.id === selected.id ? { ...trip, trip_status: 1 } : trip;
    setTrips((current) => current.map(update));
    setSelected(update(selected));
    cacheRef.current.forEach((value, key) => cacheRef.current.set(key, value.map(update)));
  };

  const journeyMap = <Suspense fallback={<div className="grid h-full place-items-center bg-map-land text-sm text-secondary-text">Opening the map…</div>}><MapView stops={selected ? undefined : stops} blocks={selected?.itinerary} /></Suspense>;

  return <section className="grid h-full min-h-0 bg-page tablet:grid-cols-[370px_minmax(0,1fr)] desktop:grid-cols-[420px_minmax(0,1fr)]" aria-label="Your trip history">
    <div className="relative z-10 flex min-h-0 flex-col border-divider bg-surface tablet:border-r">
      <header className="shrink-0 border-b border-divider px-5 py-5 tablet:px-6 tablet:py-6">
        {selected ? <button className="inline-flex min-h-9 items-center gap-2 text-xs font-medium text-primary" onClick={() => setSelected(null)}><ArrowLeft size={16} aria-hidden="true" />Back to trips</button> : <>
          <div className="flex items-center justify-between gap-4"><div><span className="eyebrow text-[10px]">Your journeys</span><h1 className="mt-1 text-[26px] font-semibold tracking-[-0.045em]">Trips</h1></div><button className={`grid size-11 place-items-center rounded-xl border ${showFilters || filters.startDate || filters.endDate ? "border-primary bg-selected-item text-primary" : "border-divider text-secondary-text hover:bg-page"}`} aria-label="Filter trips by date" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal size={18} aria-hidden="true" /></button></div>
          <p className="mt-1 text-xs text-secondary-text">Journeys you’ve planned and taken.</p>
          {showFilters && <form className="mt-5 grid grid-cols-2 gap-3" onSubmit={applyDates}>
            <label className="min-w-0 text-[11px] font-medium text-secondary-text">From<input type="date" name="startDate" defaultValue={filters.startDate} onInput={(event) => { const end = event.currentTarget.form?.elements.namedItem("endDate") as HTMLInputElement | null; end?.setCustomValidity(""); }} className="mt-1.5 block min-h-11 w-full min-w-0 rounded-lg border border-divider bg-page px-2 text-xs text-main-text" /></label>
            <label className="min-w-0 text-[11px] font-medium text-secondary-text">To<input type="date" name="endDate" defaultValue={filters.endDate} onInput={(event) => event.currentTarget.setCustomValidity("")} className="mt-1.5 block min-h-11 w-full min-w-0 rounded-lg border border-divider bg-page px-2 text-xs text-main-text" /></label>
            <button type="submit" className="min-h-10 rounded-lg bg-primary px-3 text-xs font-semibold text-white">Apply dates</button><button type="button" className="min-h-10 text-xs font-medium text-secondary-text" onClick={() => { setFilters({ startDate: "", endDate: "" }); setPage(0); setShowFilters(false); }}>Clear dates</button>
          </form>}
          {!showFilters && (filters.startDate || filters.endDate) && <p className="mt-3 text-[11px] text-primary">{filters.startDate || "Any date"} → {filters.endDate || "Any date"}</p>}
        </>}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" aria-busy={loading}>
        {selected ? <>{!desktop && <div className="h-[220px]">{journeyMap}</div>}<JourneyDetails key={selected.id} tripId={selected.id} blocks={selected.itinerary} status={selected.trip_status} totals={{ price: selected.price, time: selected.time, distance: selected.distance }} onComplete={completed} /></> : <>
          <RequestState loading={loading} error={!loading ? error : null} empty={!loading && !error && !trips.length} title="No journeys here yet" description={filters.startDate || filters.endDate ? "Try another date range." : "Plan a trip and your journey will appear here."} onRetry={() => setRevision((value) => value + 1)} />
          {!loading && !error && <ul className="divide-y divide-divider/70">{trips.map((trip) => {
            const labels = tripLabel(trip, [...stops, ...places]);
            return <li key={trip.id}><button className="w-full px-5 py-5 text-left hover:bg-page tablet:px-6" onClick={() => setSelected(trip)}>
              <div className="flex items-center justify-between gap-3"><span className="text-[11px] text-secondary-text">{displayDate(trip.carried_out_at)}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${trip.trip_status === 1 ? "bg-[#E9EFE8] text-[#466249]" : "bg-selected-item text-primary"}`}>{trip.trip_status === 1 ? "Completed" : "Planned"}</span></div>
              <h2 className="mt-3 flex items-center gap-2 text-sm font-semibold leading-snug"><span className="min-w-0 flex-1">{labels.from}</span><ArrowRight size={15} className="shrink-0 text-input-outline" aria-label="to" /><span className="min-w-0 flex-1">{labels.to}</span></h2>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-secondary-text"><span className="font-semibold text-primary">{formatFare(trip.price)}</span><span>{formatDuration(trip.time)}</span><span>{trip.distance_estimated ? "Est. " : ""}{formatDistance(trip.distance)}</span></div>
            </button></li>;
          })}</ul>}
        </>}
      </div>
      {!selected && <nav className="flex shrink-0 items-center justify-between gap-3 border-t border-divider px-4 py-3 text-xs" aria-label="Trip history pages">
        <button className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-medium text-primary hover:bg-page disabled:opacity-35" disabled={loading || page === 0} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={17} aria-hidden="true" />Previous</button><span className="tabular-nums text-secondary-text" aria-live="polite">Page {page + 1}</span><button className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-medium text-primary hover:bg-page disabled:opacity-35" disabled={loading || Boolean(error) || !hasNext} onClick={() => setPage((value) => value + 1)}>Next<ChevronRight size={17} aria-hidden="true" /></button>
      </nav>}
    </div>
    {desktop && <div className="relative min-h-0"><div className="h-full">{journeyMap}</div>{!selected && <p className="absolute top-5 left-5 z-10 rounded-xl border border-divider bg-surface px-4 py-3 text-xs text-secondary-text shadow-sm">Select a journey to see its route.</p>}</div>}
  </section>;
};

export default Trips;
