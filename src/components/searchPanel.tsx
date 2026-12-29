import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Briefcase, BusFront, ChevronLeft, House, LoaderCircle, LocateFixed, MapPin, Star, X } from "lucide-react";
import type { SavedSpots } from "../common/savedSpots";
import type { Endpoint, Place, TransitStop } from "../interfaces/transit";
import CatalogueRow from "./catalogueRow";
import RequestState from "./requestState";
import type { TileTone } from "./iconTile";

export type SearchPurpose = "find" | "home" | "work";
export type SearchList = "start" | "saved" | "recent" | "all";

type SearchPanelProps = {
  purpose: SearchPurpose;
  list: SearchList;
  onListChange: (list: SearchList) => void;
  stops: TransitStop[];
  places: Place[];
  spots: SavedSpots;
  describe: (spot: Endpoint) => string;
  onChoose: (spot: Endpoint) => void;
  onSetSpot: (slot: "home" | "work") => void;
  onToggleSaved: (spot: Endpoint) => void;
  onClearRecent: () => void;
  onBack: () => void;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
};

const headings: Record<SearchList, string> = { start: "Recent", saved: "Saved places", recent: "Recent", all: "All stops" };
const shortcuts: { slot: "home" | "work"; label: string; icon: LucideIcon; tone: TileTone }[] = [
  { slot: "home", label: "Home", icon: House, tone: "green" },
  { slot: "work", label: "Work", icon: Briefcase, tone: "orange" },
];

const SearchPanel = ({ purpose, list, onListChange, stops, places, spots, describe, onChoose, onSetSpot, onToggleSaved, onClearRecent, onBack, loading, error, onRetry, hasMore, loadingMore, onLoadMore }: SearchPanelProps) => {
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Lists are for picking from, so only a search opens the keyboard.
  useEffect(() => { if (list === "start") inputRef.current?.focus(); }, [purpose, list]);

  const search = query.trim().toLowerCase();
  const matches = (item: { name: string }) => item.name.toLowerCase().includes(search);
  const stopSpots = stops.map((stop): Endpoint => ({ ...stop, kind: "stop" }));
  const listed: Endpoint[] = search
    ? [...stopSpots, ...places.map((place): Endpoint => ({ ...place, kind: "place" }))].filter(matches)
    : list === "all" ? [...stopSpots].sort((a, b) => a.name.localeCompare(b.name))
    : list === "saved" ? spots.saved : spots.recent;

  const locate = () => {
    if (!navigator.geolocation) { setLocationError("Location isn’t available in this browser."); return; }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setLocating(false);
      onChoose({ kind: "location", name: "My location", latitude: coords.latitude, longitude: coords.longitude });
    }, () => { setLocating(false); setLocationError("We couldn’t access your location. Search for a stop instead."); }, { timeout: 10000 });
  };

  const title = purpose === "find" ? "Search stops and places" : `Choose your ${purpose} address`;
  const heading = search ? "Results" : headings[list];
  const browsing = Boolean(search) || list === "all";
  const empty = search
    ? { title: "No matches yet", description: hasMore ? "Load more stops below to widen your search." : "Try another name, or check back as the city’s routes grow." }
    : list === "saved" ? { title: "Nothing saved yet", description: "Open a stop or place and choose Save to keep it here." }
    : list === "all" ? { title: "Stops are on their way", description: "Check back as the city’s routes grow." }
    : { title: "No recent places", description: "Stops and places you look up will show here." };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 scrollbar-none tablet:px-5 tablet:py-[22px]">
      <h1 className="sr-only">{title}</h1>
      <div role="search" className="flex h-12 items-center rounded-3xl bg-field pr-2 ring-[1.5px] ring-action">
        <button type="button" className="app-icon-button ml-1" aria-label="Back" onClick={() => list === "start" || purpose !== "find" ? onBack() : onListChange("start")}><ChevronLeft size={20} aria-hidden="true" /></button>
        <input ref={inputRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={title} placeholder={purpose === "find" ? "Where to?" : `Search for your ${purpose} address`} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm! placeholder:text-secondary-text! focus-visible:outline-none tablet:text-sm [&::-webkit-search-cancel-button]:appearance-none" />
        {query && <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full text-secondary-text hover:bg-divider/60" aria-label="Clear search" onClick={() => { setQuery(""); inputRef.current?.focus(); }}><X size={15} aria-hidden="true" /></button>}
      </div>

      {!search && list === "start" && (
        <ul className="mt-3">
          <CatalogueRow icon={LocateFixed} tone="blue" name={locating ? "Finding you…" : "Use my current location"} onClick={() => { if (!locating) locate(); }} />
          {purpose === "find" && <>
            {shortcuts.map(({ slot, label, icon, tone }) => {
              const spot = spots[slot];
              return <CatalogueRow key={slot} icon={icon} tone={tone} name={label} detail={spot?.name ?? `Add your ${slot} address`} onClick={() => spot ? onChoose(spot) : onSetSpot(slot)} action={<button type="button" className="app-pill h-[30px] px-3 text-xs" aria-label={`${spot ? "Change" : "Set"} ${slot} address`} onClick={() => onSetSpot(slot)}>{spot ? "Change" : "Set"}</button>} />;
            })}
            <CatalogueRow icon={Star} tone="amber" name="Saved places" onClick={() => onListChange("saved")} />
          </>}
        </ul>
      )}
      {locationError && <p role="alert" className="mt-2 rounded-2xl bg-error-bg p-3 text-[13px] leading-relaxed text-error-text">{locationError}</p>}

      {(browsing || list !== "start" || listed.length > 0) && <section className="mt-5" aria-labelledby="search-list-title">
        <div className="flex min-h-5 items-center justify-between gap-3">
          <h2 id="search-list-title" className="app-section-title">{heading}</h2>
          {browsing ? <span className="text-xs text-secondary-text" role="status">{listed.length} {search ? listed.length === 1 ? "match" : "matches" : listed.length === 1 ? "stop" : "stops"}</span> : list !== "saved" && listed.length > 0 && <button type="button" className="app-link" onClick={onClearRecent}>Clear</button>}
        </div>
        <RequestState loading={browsing && loading && !stops.length} error={browsing && !stops.length ? error : null} empty={!listed.length && !(browsing && (loading || error))} {...empty} onRetry={onRetry} />
        <ul className="mt-1.5">
          {listed.map((spot) => (
            <CatalogueRow
              key={`${spot.kind}-${spot.id ?? `${spot.latitude},${spot.longitude}`}`}
              icon={spot.kind === "stop" ? BusFront : MapPin}
              name={spot.name}
              detail={describe(spot)}
              onClick={() => onChoose(spot)}
              action={list === "saved" && !search && <button type="button" className="app-icon-button text-accent-amber" aria-label={`Remove ${spot.name} from saved places`} onClick={() => onToggleSaved(spot)}><Star size={18} fill="currentColor" aria-hidden="true" /></button>}
            />
          ))}
        </ul>
        {browsing && hasMore && <button type="button" className="app-link min-h-11 disabled:opacity-50" disabled={loadingMore || loading} onClick={onLoadMore}>{loadingMore && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}Load more stops</button>}
      </section>}
    </div>
  );
};

export default SearchPanel;
