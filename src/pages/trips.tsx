import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ChevronLeft, ChevronRight, Clock3, SlidersHorizontal } from "lucide-react";
import { apiErrorMessage, listTripPage } from "../common/transit";
import type { TripHistoryCache } from "../common/transit";
import {formatDistance, formatDuration, formatFare, tripLabel} from "../common/format";
import type { TripSummary } from "../interfaces/transit";
import { useSavedTrip } from "../hooks/useSavedTrip";
import { useCatalogue } from "../hooks/useCatalogue";
import { useDesktop } from "../hooks/useDesktop";
import JourneyDetails from "../components/journeyDetails";
import MapWorkspace from "../components/mapWorkspace";
import PanelHeading from "../components/panelHeading";
import ProfileMenu from "../components/profileMenu";
import RequestState from "../components/requestState";
import SegmentedControl from "../components/segmentedControl";
import TripStats from "../components/tripStats";
import { Distance } from "../components/travelIcons";

const MapView = lazy(() => import("../components/map"));
const PAGE_SIZE = 20;
const statuses = [
  { value: 1, label: "Completed" },
  { value: 0, label: "Planned" },
] as const;

// Rows sit under a month heading, so each row only needs the day and month.
const displayDay = (value: string) => new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short" }).format(new Date(value));
const displayMonth = (value: string) => {
  const date = new Date(value);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat("en-NG", { month: "long", year: thisYear ? undefined : "numeric" }).format(date);
};

const Trips = () => {
  const { stops, places } = useCatalogue();
  const desktop = useDesktop();
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [selected, setSelected] = useState<TripSummary | null>(null);
  const [lastOpenedId, setLastOpenedId] = useState<string | null>(null);
  // Beside the list, the map always shows a route: the last opened trip, or the newest one.
  const previewed = desktop ? trips.find((trip) => trip.id === lastOpenedId) ?? trips[0] : undefined;
  const shownId = selected?.id ?? previewed?.id ?? null;
  const detail = useSavedTrip(shownId);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [statsRevision, setStatsRevision] = useState(0);
  const [expanded, setExpanded] = useState(true);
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

  const closeTrip = () => setSelected(null);
  const catalogue = [...stops, ...places];
  const openedLabel = selected ? tripLabel(detail.trip ?? selected, catalogue) : null;

  const journeyMap = (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center bg-map-land text-sm text-secondary-text">
          Opening the map…
        </div>
      }
    >
      <MapView stops={stops} blocks={detail.trip?.itinerary}/>
    </Suspense>
  );

  const dateField = "mt-1.5 block min-h-11 w-full min-w-0 rounded-[14px] bg-card px-3 text-sm text-main-text tablet:bg-field";

  return (
    <MapWorkspace
      // The phone list is a page of its own, so the map only loads there once a trip is open.
      map={desktop || selected ? journeyMap : null}
      layout={selected ? "sheet" : "page"}
      sheet="journey"
      expanded={expanded}
      onExpandedChange={setExpanded}
      controls={selected && <button type="button" className="map-float app-icon-button" aria-label="Back to trips" onClick={closeTrip}><ChevronLeft size={20} aria-hidden="true" /></button>}
      collapsed={selected && (
        <button type="button" className="block min-h-11 w-full text-left" onClick={() => setExpanded(true)}>
          <span className="app-title block truncate text-lg">To {openedLabel?.to}</span>
          <span className="mt-0.5 block text-[13px] text-secondary-text">{formatFare(selected.price)}</span>
        </button>
      )}
    >
      {selected ? (
        detail.trip && openedLabel ? (
          <JourneyDetails
            key={selected.id}
            tripId={selected.id}
            from={openedLabel.from}
            to={openedLabel.to}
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
            backLabel="Back to trips"
            onClose={closeTrip}
          />
        ) : (
          <div className="px-4 pt-2 tablet:px-5 tablet:pt-4">
            <PanelHeading title="Your journey" backLabel="Back to trips" onBack={closeTrip} />
            <RequestState
              loading={detail.loading}
              error={detail.error}
              onRetry={detail.retry}
            />
          </div>
        )
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-[18px] pb-tab-bar scrollbar-none tablet:px-5 tablet:pt-[22px]" aria-busy={loading}>
          <header>
            <div className="flex items-center gap-2">
              <h1 className="app-title flex-1 text-[22px]">Trips</h1>
              <button
                type="button"
                className={`app-icon-button ${showFilters || hasDateFilter ? "bg-nav-active text-primary" : "max-tablet:bg-card max-tablet:shadow-[0_2px_10px_rgba(10,18,48,.1)] tablet:-mr-1.5 tablet:hover:bg-field"}`}
                aria-label="Filter trips by date"
                aria-expanded={showFilters}
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal size={18} aria-hidden="true" />
              </button>
              <span className="tablet:hidden"><ProfileMenu /></span>
            </div>

            {showFilters && (
              <form className="mt-4 grid grid-cols-2 gap-3" onSubmit={applyDates}>
                <label className="min-w-0 text-[13px] font-medium text-secondary-text">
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
                    className={dateField}
                  />
                </label>
                <label className="min-w-0 text-[13px] font-medium text-secondary-text">
                  To
                  <input
                    type="date"
                    name="endDate"
                    defaultValue={filters.endDate}
                    onInput={(event) =>
                      event.currentTarget.setCustomValidity("")
                    }
                    className={dateField}
                  />
                </label>
                <button type="submit" className="app-button">
                  Apply dates
                </button>
                <button
                  type="button"
                  className="min-h-[46px] rounded-full text-sm font-semibold text-secondary-text hover:bg-track"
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
              <p className="mt-2 inline-flex rounded-full bg-nav-active px-3 py-1 text-[13px] font-semibold text-primary">
                {filters.startDate || "Any date"} –{" "}
                {filters.endDate || "Any date"}
              </p>
            )}
          </header>

          <div className="mt-3.5 tablet:mt-4">
            <TripStats refreshKey={statsRevision} />
          </div>

          <div className="mt-3.5 tablet:mt-[18px]">
            <SegmentedControl
              label="Trip status"
              value={tripStatus}
              options={statuses}
              onChange={(value) => {
                setTripStatus(value);
                setPage(0);
                setTrips([]);
                setLoading(true);
              }}
            />
          </div>

          <RequestState
            loading={loading}
            error={!loading ? error : null}
            empty={!loading && !error && !trips.length}
            title={tripStatus === 1 ? "No completed journeys yet" : "No planned journeys here"}
            description={hasDateFilter ? "Try another date range." : tripStatus === 1 ? "Mark a journey as completed to see it here. Switch to Planned to find your saved plans." : "Plan a trip and your saved journey will appear here."}
            onRetry={() => setRevision((value) => value + 1)}
          />
          {!loading && !error && groups.map((group) => (
            <section key={group.label} className="mt-4" aria-label={group.label}>
              <h2 className="app-section-title">{group.label}</h2>
              <ul className="mt-2 space-y-2.5">
                {group.trips.map((trip) => {
                  const labels = tripLabel(trip, catalogue);
                  return (
                    <li key={trip.id}>
                      <button
                        type="button"
                        className={`w-full rounded-[20px] bg-card p-3.5 text-left tablet:bg-field ${previewed?.id === trip.id ? "ring-2 ring-action" : ""}`}
                        onClick={() => { setSelected(trip); setLastOpenedId(trip.id); setExpanded(true); }}
                      >
                        <span className="flex items-start gap-3">
                          <span className="min-w-0 flex-1 space-y-1.5">
                            <span className="flex items-center gap-2.5 text-[13px] leading-[18px] text-secondary-text">
                              <span className="size-2 shrink-0 rounded-full bg-accent-green" aria-hidden="true" />
                              <span className="sr-only">From </span>
                              <span className="truncate">{labels.from}</span>
                            </span>
                            <span className="flex items-center gap-2.5 text-sm leading-[18px] font-semibold">
                              <span className="size-2 shrink-0 rounded-full bg-accent-red" aria-hidden="true" />
                              <span className="sr-only">To </span>
                              <span className="truncate">{labels.to}</span>
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block text-sm leading-[18px] font-semibold">{formatFare(trip.price)}</span>
                            <span className="mt-0.5 block text-xs leading-4 text-secondary-text">{displayDay(trip.carried_out_at)}</span>
                          </span>
                        </span>
                        <span className="mt-3 flex gap-4 text-xs leading-4 text-secondary-text">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3 size={14} aria-hidden="true" />
                            {formatDuration(trip.time)}
                          </span>
                          {Boolean(trip.distance) && (
                            <span className="inline-flex items-center gap-1.5">
                              <Distance size={14} aria-hidden="true" />
                              {trip.distance_estimated ? "Est. " : ""}
                              {formatDistance(trip.distance)}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          {(page > 0 || hasNext) && (
            <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Trip history pages">
              <button
                type="button"
                className="app-link min-h-11 disabled:opacity-35"
                disabled={loading || page === 0}
                onClick={() => setPage((value) => value - 1)}
              >
                <ChevronLeft size={17} aria-hidden="true" />
                Previous
              </button>
              <span className="text-[13px] tabular-nums text-secondary-text" aria-live="polite">
                Page {page + 1}
              </span>
              <button
                type="button"
                className="app-link min-h-11 disabled:opacity-35"
                disabled={loading || Boolean(error) || !hasNext}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      )}
    </MapWorkspace>
  );
};

export default Trips;
