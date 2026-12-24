import { lazy, Suspense, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import * as m from "motion/react-m";
import { ArrowLeft, ArrowUpRight, ChevronRight, Flag, LoaderCircle, MapPin} from "lucide-react";
import { useCatalogue } from "../hooks/useCatalogue";
import type {Endpoint, MapSelection, PlannedTrip, TransitStop} from "../interfaces/transit";
import SearchBar from "../components/searchbar";
import MapWorkspace from "../components/mapWorkspace";
import RequestState from "../components/requestState";
import BusStopIcon from "../components/busStopIcon";
import Planner from "../components/planner";
import JourneyDetails from "../components/journeyDetails";
import { formatFare, journeyTotals } from "../common/format";

const MapView = lazy(() => import("../components/map"));
const highlights = ["kubwa", "berger", "jabi", "wuse", "gwarinpa", "mabushi", "nyanya"];
const rank = (stop: TransitStop) => {
  const index = highlights.findIndex((name) =>
    stop.name.toLowerCase().includes(name),
  );
  return index === -1 ? highlights.length : index;
};

const Home = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationState = location.state as {
    destination?: Endpoint;
    openPlanner?: boolean;
  } | null;
  
  const initialDestination = navigationState?.destination ?? null;
  const catalogue = useCatalogue();
  const {stops, places, loading, error, loadingMore, hasMoreStops, loadMoreStops, retry} = catalogue;
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(Boolean(initialDestination || navigationState?.openPlanner));
  const [selected, setSelected] = useState<MapSelection | null>(initialDestination?.id && initialDestination.kind !== "location" ? { kind: initialDestination.kind, id: initialDestination.id } : null);

  const [view, setView] = useState<"explore" | "planner" | "journey">(initialDestination || navigationState?.openPlanner ? "planner" : "explore");
  const [origin, setOrigin] = useState<Endpoint | null>(null);
  const [destination, setDestination] = useState<Endpoint | null>(initialDestination);
  const [trip, setTrip] = useState<PlannedTrip | null>(null);
  
  const selectedStop =selected?.kind === "stop" ? stops.find((stop) => stop.id === selected.id) : undefined;
  const selectedPlace = selected?.kind === "place" ? places.find((place) => place.id === selected.id) : undefined;
  const selectedItem = selectedStop ?? selectedPlace;
  const matching = query.trim()
    ? stops.filter((stop) =>
        stop.name.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : [...stops]
        .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
        .filter(
          (stop, index, all) =>
            all.findIndex(
              (item) => item.name.toLowerCase() === stop.name.toLowerCase(),
            ) === index,
        )
        .slice(0, 10);

  const choose = (item: MapSelection) => {
    setSelected(item);
    setView("explore");
    setExpanded(true);
  };

  const openPlanner = (asOrigin = false) => {
    if (selectedItem) {
      const endpoint: Endpoint = { ...selectedItem, kind: selected!.kind };
      if (asOrigin) setOrigin(endpoint);
      else setDestination(endpoint);
    }
    setView("planner");
    setExpanded(true);
  };

  return (
    <MapWorkspace
      expanded={expanded}
      onExpandedChange={setExpanded}
      map={
        <Suspense
          fallback={
            <div className="grid h-full place-items-center bg-map-land text-sm text-secondary-text">
              Opening the map…
            </div>
          }
        >
          <MapView
            stops={stops}
            places={
              selected?.kind === "place"
                ? places.filter((place) => place.id === selected.id)
                : undefined
            }
            selected={selected}
            onSelect={choose}
            blocks={view === "journey" ? trip?.route_blocks : undefined}
          />
        </Suspense>
      }
      header={
        <>
          <div className="mb-5 hidden tablet:block">
            <span className="eyebrow text-[10px]">
              <MapPin size={12} aria-hidden="true" />
              Abuja, Nigeria
            </span>
            <h1 className="mt-2 text-[25px] leading-tight font-semibold tracking-[-0.045em]">
              Where are you headed?
            </h1>
          </div>
          <SearchBar
            value={query}
            onChange={(value) => {
              setQuery(value);
              setSelected(null);
              setView("explore");
              setExpanded(true);
            }}
            onFocus={() => {
              setView("explore");
              setSelected(null);
              setExpanded(true);
            }}
            placeholder="Search stops"
            label="Search stops in Abuja"
          />
        </>
      }
      collapsed={
        <div className="flex items-center justify-between gap-4">
          <button
            className="min-h-11 text-left"
            onClick={() => setExpanded(true)}
          >
            <span className="block text-sm font-semibold">
              {view === "journey" && trip ? "Your journey" : (selectedItem?.name ?? "Explore Abuja")}
            </span>
            <span className="mt-0.5 block text-[11px] text-secondary-text">
              {view === "journey" && trip ? formatFare(journeyTotals(trip.route_blocks).price) : "Stops, connections, and your next trip"}
            </span>
          </button>
          <button
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-action text-white"
            onClick={() => view === "journey" ? setExpanded(true) : openPlanner()}
            aria-label={view === "journey" ? "View journey" : "Plan a trip"}
          >
            <ArrowUpRight size={20} aria-hidden="true" />
          </button>
        </div>
      }
    >
      <m.div
        key={`${view}-${selected?.id ?? ""}`}
        className="flex min-h-0 flex-1 flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
      >
        {view === "planner" ? (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none">
            <button
              className="mt-3 ml-5 inline-flex min-h-9 items-center gap-2 text-xs font-medium text-primary tablet:ml-6"
              onClick={() => setView("explore")}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Back to map
            </button>
            <Planner
              stops={stops}
              places={places}
              initialOrigin={origin}
              initialDestination={destination}
              onPlan={(nextTrip, from, to) => {
                setTrip(nextTrip);
                setOrigin(from);
                setDestination(to);
                setSelected(null);
                setView("journey");
                navigate("/dashboard", { replace: true, state: null });
              }}
            />
          </div>
        ) : view === "journey" && trip ? (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none">
            <JourneyDetails
              key={trip.trip_id}
              tripId={trip.trip_id}
              blocks={trip.route_blocks}
              onClose={() => setView("planner")}
            />
          </div>
        ) : selectedItem ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 tablet:px-6">
            <button
              className="mb-4 inline-flex min-h-8 items-center gap-2 text-xs font-medium text-primary"
              onClick={() => setSelected(null)}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              All stops
            </button>
            <span className="eyebrow block text-[10px]">
              {selectedStop ? "Boarding point" : "Place"}
            </span>
            <h2 className="mt-2 text-2xl leading-tight font-semibold tracking-[-0.045em]">
              {selectedItem.name}
            </h2>
            <p className="mt-3 text-xs text-secondary-text">Abuja, Nigeria</p>
            {selectedPlace && (
              <p className="mt-4 text-sm leading-relaxed text-secondary-text">
                {selectedPlace.description}
              </p>
            )}
            <button
              className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-action text-sm font-semibold text-white hover:bg-action-hover"
              onClick={() => openPlanner()}
            >
              Get directions
              <ArrowUpRight size={18} aria-hidden="true" />
            </button>
            <button
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs font-medium text-primary"
              onClick={() => openPlanner(true)}
            >
              <MapPin size={15} aria-hidden="true" />
              Use as starting point
            </button>
            <button
              className="mt-1 flex min-h-11 items-center gap-2 text-xs text-secondary-text hover:text-primary"
              onClick={() =>
                navigate("/dashboard/contribute", {
                  state: {
                    targetType: selected!.kind,
                    targetId: selectedItem.id,
                  },
                })
              }
            >
              <Flag size={14} aria-hidden="true" />
              Report an issue
            </button>
          </div>
        ) : (
          <>
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-divider px-5 py-3.5 tablet:px-6">
              <h2 className="text-xs font-semibold">
                {query.trim() ? "Search results" : "Explore stops"}
              </h2>
              {query.trim() && (
                <span className="text-[10px] text-secondary-text">
                  {matching.length} matches
                </span>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none">
              <RequestState
                loading={loading && !stops.length}
                error={!stops.length ? error : null}
                empty={!loading && !error && !matching.length}
                title={
                  query ? "No matching stops loaded" : "Stops are on their way"
                }
                description={
                  hasMoreStops
                    ? "Load more stops below to expand your search."
                    : "Try another name or check back as the city’s routes grow."
                }
                onRetry={retry}
              />
              {error && stops.length > 0 && (
                <p
                  role="alert"
                  className="border-b border-divider px-5 py-3 text-xs leading-relaxed text-secondary-text"
                >
                  {error}
                  <button
                    className="ml-2 font-semibold text-primary underline"
                    onClick={retry}
                  >
                    Retry
                  </button>
                </p>
              )}
              <ul className="divide-y divide-divider/70">
                {matching.map((stop) => (
                  <li key={stop.id}>
                    <button
                      className="flex min-h-[76px] w-full items-center gap-3 px-4 py-2 text-left hover:bg-page tablet:px-5"
                      onClick={() => choose({ kind: "stop", id: stop.id })}
                    >
                      <span className="shrink-0">
                        <BusStopIcon />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium leading-snug">
                          {stop.name}
                        </span>
                        <span className="mt-1 block text-[11px] text-secondary-text">
                          Bus stop · Abuja
                        </span>
                      </span>
                      <ChevronRight
                        size={16}
                        className="shrink-0 text-input-outline"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
              {hasMoreStops && (
                <div className="px-5 py-4">
                  <p className="mb-2 text-[11px] leading-relaxed text-secondary-text">
                    Expand your search with more stops.
                  </p>
                  <button
                    className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-primary disabled:opacity-50"
                    disabled={loadingMore || loading}
                    onClick={() => void loadMoreStops()}
                  >
                    {loadingMore && (
                      <LoaderCircle
                        size={14}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    Load more stops
                  </button>
                </div>
              )}
            </div>
            <div className="shrink-0 border-t border-divider bg-surface px-5 py-4 tablet:px-6">
              <button
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-action text-sm font-semibold text-white hover:bg-action-hover"
                onClick={() => openPlanner()}
              >
                Plan a trip
                <ArrowUpRight size={19} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </m.div>
    </MapWorkspace>
  );
};

export default Home;
