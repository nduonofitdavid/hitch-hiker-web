import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {ArrowLeft, ChevronLeft, ChevronRight, SlidersHorizontal} from "lucide-react";
import { apiErrorMessage, listTripPage } from "../common/transit";
import type { TripHistoryCache } from "../common/transit";
import {formatDistance, formatDuration, formatFare, tripLabel} from "../common/format";
import type { TripSummary } from "../interfaces/transit";
import { useSavedTrip } from "../hooks/useSavedTrip";
import { useCatalogue } from "../hooks/useCatalogue";
import { useDesktop } from "../hooks/useDesktop";
import JourneyDetails from "../components/journeyDetails";
import RequestState from "../components/requestState";
import TripStats from "../components/tripStats";

const MapView = lazy(() => import("../components/map"));
const PAGE_SIZE = 20;

// Rows sit under a month heading, so each row only needs the day and month.
const displayDay = (value: string) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short" }).format(new Date(value));
const displayMonth = (value: string) => new Intl.DateTimeFormat("en-NG", { month: "long", year: "numeric" }).format(new Date(value));

const Trips = () => {
  const { stops, places } = useCatalogue();
  const desktop = useDesktop();
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [selected, setSelected] = useState<TripSummary | null>(null);
  const detail = useSavedTrip(selected?.id ?? null);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [statsRevision, setStatsRevision] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [tripStatus, setTripStatus] = useState<0 | 1>(1);
  const [filters, setFilters] = useState({ startDate: "", endDate: "" });
  const cacheRef = useRef(new Map<string, TripHistoryCache>());

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const key = JSON.stringify(filters);
        let history = cacheRef.current.get(key);
        if (!history) {
          history = { trips: [], nextOffset: 0, hasMore: true };
          cacheRef.current.set(key, history);
        }
        const result = await listTripPage(
          history,
          {
            tripStatus,
            offset: page * PAGE_SIZE,
            limit: PAGE_SIZE + 1,
            ...filters,
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        if (!result.length && page > 0) {
          setPage((value) => value - 1);
          return;
        }
        setTrips(result.slice(0, PAGE_SIZE));
        setHasNext(result.length > PAGE_SIZE);
      } catch (error) {
        if (!controller.signal.aborted) setError(apiErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [page, filters, tripStatus, revision]);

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
    const update = (trip: TripSummary): TripSummary => trip.id === selected.id ? { ...trip, trip_status: 1 } : trip;
    setTrips((current) => current.map(update));
    setSelected(update(selected));
    cacheRef.current.forEach((history) => {history.trips = history.trips.map(update)});
    setRevision((value) => value + 1);
    setStatsRevision((value) => value + 1);
  };

  // Trips arrive newest first; consecutive trips from the same month share a heading.
  const groups = trips.reduce<{ label: string; trips: TripSummary[] }[]>(
    (all, trip) => {
      const label = displayMonth(trip.carried_out_at);
      const last = all[all.length - 1];
      if (last && last.label === label) last.trips.push(trip);
      else all.push({ label, trips: [trip] });
      return all;
    },
    [],
  );

  const hasDateFilter = Boolean(filters.startDate || filters.endDate);

  const journeyMap = (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center bg-map-land text-sm text-secondary-text">
          Opening the map…
        </div>
      }
    >
      <MapView stops={selected ? undefined : stops} blocks={detail.trip?.itinerary}/>
    </Suspense>
  );

  return (
    <section className="grid h-full min-h-0 bg-page tablet:grid-cols-[370px_minmax(0,1fr)] desktop:grid-cols-[420px_minmax(0,1fr)]" aria-label="Your trip history">
      <div className="relative z-10 flex min-h-0 flex-col border-divider bg-surface tablet:border-r">
        <header className="shrink-0 border-b border-divider px-5 pb-4 pt-5 tablet:px-6 tablet:pt-6">
          {selected ? (
            <button type="button" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-primary" onClick={() => setSelected(null)}>
              <ArrowLeft size={16} aria-hidden="true" />
              Back to trips
            </button>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-[28px] font-semibold leading-none tracking-[-0.045em]">
                    Trips
                  </h1>
                  <p className="mt-2 text-[13px] text-secondary-text">
                    {tripStatus === 1 ? "The journeys you’ve completed." : "Saved plans for your next journey."}
                  </p>
                </div>
                <button
                  type="button"
                  className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors ${showFilters || hasDateFilter ? "bg-selected-item text-primary" : "text-secondary-text hover:bg-page"}`}
                  aria-label="Filter trips by date"
                  aria-expanded={showFilters}
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <SlidersHorizontal size={18} aria-hidden="true" />
                </button>
              </div>

              <div
                className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-page p-1"
                role="group"
                aria-label="Trip status"
              >
                {(
                  [
                    { value: 1, label: "Completed" },
                    { value: 0, label: "Planned" },
                  ] as const
                ).map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={tripStatus === value}
                    className={`min-h-9 rounded-full px-3 text-xs font-semibold transition-colors ${tripStatus === value ? "bg-surface text-main-text shadow-xs" : "text-secondary-text hover:text-main-text"}`}
                    onClick={() => {
                      if (tripStatus === value) return;
                      setTripStatus(value);
                      setPage(0);
                      setSelected(null);
                      setTrips([]);
                      setLoading(true);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {showFilters && (
                <form className="mt-4 grid grid-cols-2 gap-3" onSubmit={applyDates}>
                  <label className="min-w-0 text-xs font-medium text-secondary-text">
                    From
                    <input
                      type="date"
                      name="startDate"
                      defaultValue={filters.startDate}
                      onInput={(event) => {
                        const end =
                          event.currentTarget.form?.elements.namedItem(
                            "endDate",
                          ) as HTMLInputElement | null;
                        end?.setCustomValidity("");
                      }}
                      className="mt-1.5 block min-h-11 w-full min-w-0 rounded-xl bg-page px-3 text-sm text-main-text"
                    />
                  </label>
                  <label className="min-w-0 text-xs font-medium text-secondary-text">
                    To
                    <input
                      type="date"
                      name="endDate"
                      defaultValue={filters.endDate}
                      onInput={(event) =>
                        event.currentTarget.setCustomValidity("")
                      }
                      className="mt-1.5 block min-h-11 w-full min-w-0 rounded-xl bg-page px-3 text-sm text-main-text"
                    />
                  </label>
                  <button type="submit" className="min-h-10 rounded-full bg-action px-4 text-xs font-semibold text-white">
                    Apply dates
                  </button>
                  <button
                    type="button"
                    className="min-h-10 rounded-full text-xs font-medium text-secondary-text hover:bg-page"
                    onClick={() => {
                      setFilters({ startDate: "", endDate: "" });
                      setPage(0);
                      setShowFilters(false);
                    }}
                  >
                    Clear dates
                  </button>
                </form>
              )}

              {!showFilters && hasDateFilter && (
                <p className="mt-3 inline-flex rounded-full bg-selected-item px-3 py-1 text-xs font-medium text-primary">
                  {filters.startDate || "Any date"} –{" "}
                  {filters.endDate || "Any date"}
                </p>
              )}
            </>
          )}
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none" aria-busy={loading}>
          <div hidden={Boolean(selected)}>
            <TripStats refreshKey={statsRevision} />
          </div>
          {selected ? (
            <>
              <RequestState
                loading={detail.loading}
                error={detail.error}
                onRetry={detail.retry}
              />
              {detail.trip && (
                <>
                  {!desktop && <div className="h-[220px]">{journeyMap}</div>}
                  <JourneyDetails
                    key={selected.id}
                    tripId={selected.id}
                    blocks={detail.trip.itinerary}
                    status={
                      detail.trip.trip_status === 1 ? 1 : selected.trip_status
                    }
                    totals={{
                      price: detail.trip.price,
                      time: detail.trip.time,
                      distance: detail.trip.distance,
                    }}
                    onComplete={completed}
                  />
                </>
              )}
            </>
          ) : (
            <>
              <RequestState
                loading={loading}
                error={!loading ? error : null}
                empty={!loading && !error && !trips.length}
                title={tripStatus === 1 ? "No completed journeys yet" : "No planned journeys here"}
                description={hasDateFilter ? "Try another date range." : tripStatus === 1 ? "Mark a journey as completed to see it here. Switch to Planned to find your saved plans." : "Plan a trip and your saved journey will appear here."}
                onRetry={() => setRevision((value) => value + 1)}
              />
              {!loading && !error && (
                <div className="px-3 pb-4">
                  {groups.map((group) => (
                    <section key={group.label} aria-label={group.label}>
                      <h2 className="sticky top-0 z-[1] bg-surface/95 px-3 pb-2 pt-5 text-xs font-medium text-secondary-text backdrop-blur">
                        {group.label}
                      </h2>
                      <ul className="space-y-2.5">
                        {group.trips.map((trip) => {
                          const labels = tripLabel(trip, [...stops, ...places]);
                          return (
                            <li key={trip.id}>
                              <button
                                type="button"
                                className="flex w-full items-start gap-4 rounded-2xl border border-divider/70 bg-page p-4 text-left shadow-xs transition-colors hover:border-primary/40 hover:bg-selected-item/40"
                                onClick={() => setSelected(trip)}
                              >
                                <span className="min-w-0 flex-1">
                                  {/* Start, a line, and the destination */}
                                  <span className="flex gap-3.5">
                                    <span
                                      aria-hidden="true"
                                      className="flex shrink-0 flex-col items-center py-1.5"
                                    >
                                      <span className="size-2 rounded-full bg-primary" />
                                      <span className="my-1 w-px flex-1 bg-divider" />
                                      <span className="size-2.5 rounded-full border-2 border-primary" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate text-[13px] leading-5 text-secondary-text">
                                        <span className="sr-only">From </span>
                                        {labels.from}
                                      </span>
                                      <span className="mt-2 block truncate text-sm font-semibold leading-5">
                                        <span className="sr-only">To </span>
                                        {labels.to}
                                      </span>
                                    </span>
                                  </span>
                                  <span className="mt-2.5 block pl-6 text-xs text-secondary-text">
                                    {formatDuration(trip.time)}
                                    {trip.distance ? ` · ${trip.distance_estimated ? "Est. " : ""}${formatDistance(trip.distance)}` : ""}
                                  </span>
                                </span>

                                <span className="shrink-0 text-right">
                                  <span className="block text-sm font-semibold tabular-nums text-primary">
                                    {formatFare(trip.price)}
                                  </span>
                                  <span className="mt-1 block text-xs text-secondary-text">
                                    {displayDay(trip.carried_out_at)}
                                  </span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {!selected && (
          <nav className="flex shrink-0 items-center justify-between gap-3 border-t border-divider px-4 py-3 text-xs" aria-label="Trip history pages">
            <button
              type="button"
              className="inline-flex min-h-10 items-center gap-1 rounded-full pl-2 pr-3.5 font-medium text-primary transition-colors hover:bg-page disabled:opacity-35"
              disabled={loading || page === 0}
              onClick={() => setPage((value) => value - 1)}
            >
              <ChevronLeft size={17} aria-hidden="true" />
              Previous
            </button>
            <span className="tabular-nums text-secondary-text" aria-live="polite">
              Page {page + 1}
            </span>
            <button
              type="button"
              className="inline-flex min-h-10 items-center gap-1 rounded-full pl-3.5 pr-2 font-medium text-primary transition-colors hover:bg-page disabled:opacity-35"
              disabled={loading || Boolean(error) || !hasNext}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </nav>
        )}
      </div>

      {desktop && (
        <div className="relative min-h-0">
          <div className="h-full">{journeyMap}</div>
          {!selected && (
            <p className="absolute left-5 top-5 z-10 rounded-full bg-surface px-4 py-2.5 text-xs text-secondary-text shadow-sm">
              Select a journey to see its route.
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default Trips;
