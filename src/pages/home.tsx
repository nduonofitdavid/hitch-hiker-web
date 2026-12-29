import { lazy, Suspense, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import * as m from "motion/react-m";
import { Briefcase, BusFront, ChevronLeft, Clock3, House, Navigation2, Search, Star } from "lucide-react";
import { useCatalogue } from "../hooks/useCatalogue";
import { useSavedSpots } from "../hooks/useSavedSpots";
import type { Endpoint, MapSelection, PlannedTrip, TransitStop } from "../interfaces/transit";
import type { RouteResults } from "../common/routeOptions";
import CatalogueRow from "../components/catalogueRow";
import IconTile from "../components/iconTile";
import JourneyDetails from "../components/journeyDetails";
import LogoMark from "../components/logoMark";
import MapWorkspace from "../components/mapWorkspace";
import Padi from "../components/padi";
import Planner from "../components/planner";
import PointDetails from "../components/pointDetails";
import ProfileMenu from "../components/profileMenu";
import RequestState from "../components/requestState";
import SearchPanel, { type SearchList, type SearchPurpose } from "../components/searchPanel";
import { formatFare, journeyTotals } from "../common/format";
import { sortByDistance, uniqueByName } from "../common/nearby";
import { sameSpot } from "../common/savedSpots";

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
    origin?: Endpoint;
    destination?: Endpoint;
    openPlanner?: boolean;
  } | null;

  const initialDestination = navigationState?.destination ?? null;
  const initialOrigin = navigationState?.origin ?? null;
  const { stops, places, placeTypes, loading, error, loadingMore, hasMoreStops, loadMoreStops, retry } = useCatalogue();
  const { spots, addRecent, clearRecent, toggleSaved, setSpot } = useSavedSpots();
  const [position, setPosition] = useState<{ latitude: number; longitude: number } | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [selected, setSelected] = useState<MapSelection | null>(null);
  const [view, setView] = useState<"explore" | "search" | "planner" | "journey">(initialDestination || initialOrigin || navigationState?.openPlanner ? "planner" : "explore");
  const [search, setSearch] = useState<{ purpose: SearchPurpose; list: SearchList }>({ purpose: "find", list: "start" });
  const [origin, setOrigin] = useState<Endpoint | null>(initialOrigin);
  const [destination, setDestination] = useState<Endpoint | null>(initialDestination);
  const [results, setResults] = useState<RouteResults | null>(null);
  const [trip, setTrip] = useState<PlannedTrip | null>(null);

  const selectedPlace = selected?.kind === "place" ? places.find((place) => place.id === selected.id) : undefined;
  const selectedItem = selected?.kind === "stop" ? stops.find((stop) => stop.id === selected.id) : selectedPlace;
  const selectedSpot: Endpoint | null = selected && selectedItem ? { ...selectedItem, kind: selected.kind } : null;
  const describe = (spot: Endpoint) => {
    if (spot.kind === "location") return "Your location when you added it";
    if (spot.kind === "stop") return "Bus stop · Abuja";
    const type = places.find((place) => place.id === spot.id)?.place_type;
    return `${placeTypes.find((item) => item.id === type)?.name ?? "Place"} · Abuja`;
  };

  // Until we know where someone is, lead with the stops most people travel through.
  const suggestedStops = uniqueByName(position ? sortByDistance(stops, position) : [...stops].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))).slice(0, 6);
  const nearbyStops = selectedItem ? uniqueByName(sortByDistance(stops, selectedItem)).filter((stop) => stop.id !== selectedItem.id && stop.name.toLowerCase() !== selectedItem.name.toLowerCase()).slice(0, 5) : [];

  const show = (next: typeof view) => {
    setView(next);
    setExpanded(true);
  };

  const choose = (item: MapSelection) => {
    setSelected(item);
    show("explore");
  };

  const openPlanner = (from: Endpoint | null, to: Endpoint | null) => {
    setOrigin(from);
    setDestination(to);
    setResults(null);
    setSelected(null);
    show("planner");
  };

  const openSearch = (list: SearchList = "start", purpose: SearchPurpose = "find") => {
    setSearch({ purpose, list });
    setSelected(null);
    show("search");
  };

  const chooseSpot = (spot: Endpoint) => {
    if (search.purpose !== "find") {
      setSpot(search.purpose, spot);
      setSearch({ purpose: "find", list: "start" });
      return;
    }
    // "Use my current location" answers where the trip starts; everything else is somewhere to go.
    if (spot.kind === "location" && ![spots.home, spots.work].some((saved) => saved && sameSpot(saved, spot))) {
      openPlanner(spot, destination);
      return;
    }
    if (spot.kind !== "location") addRecent(spot);
    const loaded = spot.id && (spot.kind === "stop" ? stops : places).some((item) => item.id === spot.id);
    if (loaded && spot.id && spot.kind !== "location") choose({ kind: spot.kind, id: spot.id });
    else openPlanner(origin, spot);
  };

  const goTo = (slot: "home" | "work") => {
    const spot = spots[slot];
    if (spot) openPlanner(origin, spot);
    else openSearch("start", slot);
  };

  const shortcuts = [
    { label: "Home", icon: House, tone: "green", onClick: () => goTo("home") },
    { label: "Work", icon: Briefcase, tone: "orange", onClick: () => goTo("work") },
    { label: "Saved", icon: Star, tone: "amber", onClick: () => openSearch("saved") },
    { label: "Recent", icon: Clock3, tone: "purple", onClick: () => openSearch("recent") },
  ] as const;

  const onJourney = view === "journey" && trip;
  const overMap = view === "explore" || view === "journey";
  const floatingBack = (label: string, onClick: () => void) => (
    <button type="button" className="map-float app-icon-button" aria-label={label} onClick={onClick}><ChevronLeft size={20} aria-hidden="true" /></button>
  );

  return (
    <MapWorkspace
      expanded={expanded}
      onExpandedChange={setExpanded}
      layout={view === "search" ? "cover" : view === "planner" ? "page" : "sheet"}
      sheet={onJourney ? "journey" : selectedItem ? "point" : "home"}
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
            onSelect={onJourney ? undefined : choose}
            onLocate={setPosition}
            blocks={onJourney ? trip.route_blocks : undefined}
          />
        </Suspense>
      }
      controls={overMap && (onJourney ? floatingBack("Back to plan", () => show("planner")) : (
        <div className="flex items-center justify-between">
          {selectedItem ? floatingBack("Back to all stops", () => setSelected(null)) : (
            <span className="map-float app-title flex h-10 items-center gap-2 rounded-full pr-4 pl-3.5 text-sm">
              <LogoMark className="text-primary h-4 w-[22px]" />
              Hitch Hiker
            </span>
          )}
          <ProfileMenu />
        </div>
      ))}
      mascot={view === "explore" && !selectedItem && <Padi tone="orange" eyes="lookLeft" width={56} />}
      collapsed={
        <button type="button" className="block min-h-11 w-full text-left" onClick={() => setExpanded(true)}>
          <span className="app-title block truncate text-lg">
            {onJourney ? `To ${destination?.name ?? "your destination"}` : (selectedItem?.name ?? "Where are you headed?")}
          </span>
          <span className="mt-0.5 block text-[13px] text-secondary-text">
            {onJourney ? formatFare(journeyTotals(trip.route_blocks).price) : selectedSpot ? describe(selectedSpot) : "Stops, connections, and your next trip"}
          </span>
        </button>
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
          <Planner
            stops={stops}
            places={places}
            origin={origin}
            destination={destination}
            onEndpointsChange={(from, to) => { setOrigin(from); setDestination(to); }}
            results={results}
            onResults={setResults}
            onClose={() => show("explore")}
            onChoose={(nextTrip) => {
              setTrip(nextTrip);
              if (destination && destination.kind !== "location") addRecent(destination);
              show("journey");
              navigate("/dashboard", { replace: true, state: null });
            }}
          />
        ) : view === "search" ? (
          <SearchPanel
            key={search.purpose}
            purpose={search.purpose}
            list={search.list}
            onListChange={(list) => setSearch({ purpose: "find", list })}
            stops={stops}
            places={places}
            spots={spots}
            describe={describe}
            onChoose={chooseSpot}
            onSetSpot={(slot) => openSearch("start", slot)}
            onToggleSaved={toggleSaved}
            onClearRecent={clearRecent}
            onBack={() => show("explore")}
            loading={loading}
            error={error}
            onRetry={retry}
            hasMore={hasMoreStops}
            loadingMore={loadingMore}
            onLoadMore={() => void loadMoreStops()}
          />
        ) : onJourney ? (
          <JourneyDetails
            key={trip.trip_token}
            tripToken={trip.trip_token}
            from={origin?.name ?? "Starting point"}
            to={destination?.name ?? "your destination"}
            blocks={trip.route_blocks}
            backLabel="Back to plan"
            onClose={() => show("planner")}
            onSwap={() => openPlanner(destination, origin)}
            onPlanAgain={() => openPlanner(origin, destination)}
          />
        ) : selectedSpot && selectedItem ? (
          <PointDetails
            name={selectedItem.name}
            detail={selectedPlace ? describe(selectedSpot) : "Bus stop · Abuja, Nigeria"}
            description={selectedPlace?.description}
            saved={spots.saved.some((spot) => sameSpot(spot, selectedSpot))}
            onToggleSaved={() => toggleSaved(selectedSpot)}
            onClose={() => setSelected(null)}
            onDirections={() => openPlanner(origin && !sameSpot(origin, selectedSpot) ? origin : null, selectedSpot)}
            onStartHere={() => openPlanner(selectedSpot, destination && !sameSpot(destination, selectedSpot) ? destination : null)}
            onReport={() =>
              navigate("/dashboard/contribute", {
                state: {
                  targetType: selected!.kind,
                  targetId: selectedItem.id,
                },
              })
            }
          >
            {nearbyStops.length > 0 && (
              <section className="mt-5" aria-labelledby="nearby-stops-title">
                <h2 id="nearby-stops-title" className="app-section-title">Stops nearby</h2>
                <ul className="mt-1">
                  {nearbyStops.map((stop) => (
                    <CatalogueRow key={stop.id} icon={BusFront} name={stop.name} detail="Bus stop · Abuja" onClick={() => choose({ kind: "stop", id: stop.id })} />
                  ))}
                </ul>
              </section>
            )}
          </PointDetails>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-tab-bar scrollbar-none tablet:px-5 tablet:pt-[22px]">
              <div className="flex items-center justify-between gap-3">
                <h1 className="app-title text-xl tablet:text-[22px]">Where are you headed?</h1>
                <span className="hidden tablet:block"><Padi tone="orange" pose="wave" eyes="happy" width={50} /></span>
              </div>
              <button
                type="button"
                className="mt-3 flex h-12 w-full items-center gap-2.5 rounded-3xl bg-field px-4 text-left text-sm text-secondary-text transition-colors hover:bg-track"
                onClick={() => openSearch()}
              >
                <Search size={18} className="shrink-0 text-primary" aria-hidden="true" />
                Search a stop or place
              </button>
              <div className="mt-[18px] flex justify-between tablet:justify-around">
                {shortcuts.map(({ label, icon, tone, onClick }) => (
                  <button key={label} type="button" className="flex w-[78px] flex-col items-center gap-2 text-xs leading-4 font-medium" onClick={onClick}>
                    <IconTile icon={icon} tone={tone} size="large" />
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between gap-3">
                <h2 className="app-section-title">{position ? "Stops near you" : "Popular stops"}</h2>
                {stops.length > suggestedStops.length && <button type="button" className="app-link" onClick={() => openSearch("all")}>See all</button>}
              </div>
              <RequestState
                loading={loading && !stops.length}
                error={!stops.length ? error : null}
                empty={!loading && !error && !stops.length}
                title="Stops are on their way"
                description="Check back as the city’s routes grow."
                onRetry={retry}
              />
              {error && stops.length > 0 && (
                <p role="alert" className="mt-3 rounded-2xl bg-field p-3.5 text-[13px] leading-relaxed text-secondary-text">
                  {error}
                  <button type="button" className="ml-2 font-semibold text-primary underline" onClick={retry}>Retry</button>
                </p>
              )}
              <ul className="mt-1">
                {suggestedStops.map((stop) => (
                  <CatalogueRow key={stop.id} icon={BusFront} name={stop.name} detail="Bus stop · Abuja" onClick={() => choose({ kind: "stop", id: stop.id })} />
                ))}
              </ul>
            </div>
            <div className="hidden shrink-0 px-5 pt-3 pb-[22px] tablet:block">
              <button type="button" className="app-button" onClick={() => openPlanner(origin, destination)}>
                <Navigation2 size={17} aria-hidden="true" />
                Plan a trip
              </button>
            </div>
          </>
        )}
      </m.div>
    </MapWorkspace>
  );
};

export default Home;
