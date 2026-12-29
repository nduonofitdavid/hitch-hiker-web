import { lazy, Suspense, useState } from "react";
import { useNavigate } from "react-router";
import type { LucideIcon } from "lucide-react";
import { BedDouble, LoaderCircle, MapPin, Store, Trees, Utensils } from "lucide-react";
import { useCatalogue } from "../hooks/useCatalogue";
import { useSavedSpots } from "../hooks/useSavedSpots";
import { sameSpot } from "../common/savedSpots";
import type { Endpoint } from "../interfaces/transit";
import CatalogueRow from "../components/catalogueRow";
import MapWorkspace from "../components/mapWorkspace";
import Padi from "../components/padi";
import PointDetails from "../components/pointDetails";
import RequestState from "../components/requestState";
import SearchBar from "../components/searchbar";

const MapView = lazy(() => import("../components/map"));

const categoryIcons: { match: RegExp; icon: LucideIcon; color: string }[] = [
  { match: /market|shop|mall|store/i, icon: Store, color: "text-accent-orange" },
  { match: /food|restaurant|eat|cafe/i, icon: Utensils, color: "text-accent-red" },
  { match: /park|garden|nature/i, icon: Trees, color: "text-accent-green" },
  { match: /hotel|lodg|stay/i, icon: BedDouble, color: "text-accent-purple" },
];
const categoryIcon = (name: string) => categoryIcons.find(({ match }) => match.test(name)) ?? { icon: MapPin, color: "text-primary" };

const Places = () => {
  const navigate = useNavigate();
  const { places, placeTypes, loading, error, loadingMore, hasMorePlaces, loadMorePlaces, retry } = useCatalogue();
  const { spots, addRecent, toggleSaved } = useSavedSpots();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);
  const categoryName = (id: string | null) => placeTypes.find((type) => type.id === id)?.name ?? "Place";
  const visible = places.filter((place) => (!category || place.place_type === category) && `${place.name} ${place.description} ${categoryName(place.place_type)}`.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = places.find((place) => place.id === selectedId);
  const selectedSpot: Endpoint | null = selected ? { kind: "place", id: selected.id, name: selected.name, latitude: selected.latitude, longitude: selected.longitude } : null;

  const count = `${visible.length} ${visible.length === 1 ? "place" : "places"}`;
  const filtered = Boolean(query || category);
  const title = filtered ? "Search results" : "Discover Abuja";

  const filters = (floating: boolean) => (
    <>
      <SearchBar floating={floating} value={query} onChange={(value) => { setQuery(value); setSelectedId(null); setExpanded(true); }} onFocus={() => setExpanded(true)} placeholder="Search places" label="Search loaded places in Abuja" />
      {placeTypes.length > 0 && (
        <div className="-mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-none tablet:-mx-5 tablet:px-5" role="group" aria-label="Place categories">
          {placeTypes.map((type) => {
            const { icon: Icon, color } = categoryIcon(type.name);
            const active = category === type.id;
            return <button key={type.id} type="button" className={`app-pill focus-visible:-outline-offset-2 ${active ? "bg-action text-white hover:bg-action-hover" : floating ? "map-float" : ""}`} aria-pressed={active} onClick={() => { setCategory(active ? "" : type.id); setSelectedId(null); setExpanded(true); }}><Icon size={16} className={active ? "" : color} aria-hidden="true" />{type.name}</button>;
          })}
        </div>
      )}
    </>
  );

  return (
    <MapWorkspace
      expanded={expanded}
      onExpandedChange={setExpanded}
      sheet="places"
      controls={filters(true)}
      map={
        <Suspense fallback={<div className="grid h-full place-items-center bg-map-land text-sm text-secondary-text">Opening the map…</div>}>
          <MapView places={visible} selected={selected ? { kind: "place", id: selected.id } : null} onSelect={(item) => { setSelectedId(item.id); setExpanded(true); }} />
        </Suspense>
      }
      collapsed={
        <button type="button" className="block min-h-11 w-full text-left" onClick={() => setExpanded(true)}>
          <span className="app-title block truncate text-lg">{selected?.name ?? "Discover Abuja"}</span>
          <span className="mt-0.5 block text-[13px] text-secondary-text">{selected ? categoryName(selected.place_type) : `${count} to explore`}</span>
        </button>
      }
    >
      {selected && selectedSpot ? (
        <PointDetails
          name={selected.name}
          detail={`${categoryName(selected.place_type)} · Abuja, Nigeria`}
          description={selected.description}
          saved={spots.saved.some((spot) => sameSpot(spot, selectedSpot))}
          onToggleSaved={() => toggleSaved(selectedSpot)}
          onClose={() => setSelectedId(null)}
          onDirections={() => { addRecent(selectedSpot); navigate("/dashboard", { state: { destination: selectedSpot } }); }}
          onStartHere={() => navigate("/dashboard", { state: { origin: selectedSpot } })}
          onReport={() => navigate("/dashboard/contribute", { state: { targetType: "place", targetId: selected.id } })}
        />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-tab-bar scrollbar-none tablet:px-5 tablet:pt-[22px]">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="app-title text-[19px] tablet:text-[22px]">{title}</h1>
            <span className="shrink-0 text-xs text-secondary-text">{count}</span>
          </div>
          <div className="mt-3.5 hidden tablet:block">{filters(false)}</div>
          <RequestState
            loading={loading && !places.length}
            error={!places.length ? error : null}
            empty={!loading && !error && !visible.length}
            artwork={
              <span className="flex items-end justify-center gap-4">
                <Padi tone="red" eyes="happy" width={58} />
                <Padi pose="map" eyes="down" width={76} />
                <Padi tone="yellow" eyes="lookLeft" width={58} />
              </span>
            }
            title={filtered ? "No matching places loaded" : "More of the city, soon"}
            description={hasMorePlaces ? "Load more places to widen your search." : filtered ? "Try a different name or category." : "We are adding markets, parks and places to eat across Abuja."}
            onRetry={retry}
          />
          {error && places.length > 0 && <p role="alert" className="mt-3 rounded-2xl bg-field p-3.5 text-[13px] leading-relaxed text-secondary-text">{error}<button type="button" className="ml-2 font-semibold text-primary underline" onClick={retry}>Retry</button></p>}
          <ul className="mt-1">
            {visible.map((place) => (
              <CatalogueRow key={place.id} icon={categoryIcon(categoryName(place.place_type)).icon} name={place.name} detail={`${categoryName(place.place_type)} · Abuja`} onClick={() => setSelectedId(place.id)} />
            ))}
          </ul>
          {hasMorePlaces && (
            <div className="mt-3">
              <p className="text-xs text-secondary-text">Search covers the {places.length} loaded places.</p>
              <button type="button" className="app-link min-h-11 disabled:opacity-50" disabled={loadingMore || loading} onClick={() => void loadMorePlaces()}>{loadingMore && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}Load more places</button>
            </div>
          )}
        </div>
      )}
    </MapWorkspace>
  );
};

export default Places;
