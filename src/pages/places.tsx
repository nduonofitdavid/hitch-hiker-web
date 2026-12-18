import { lazy, Suspense, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, ArrowUpRight, ChevronRight, Flag, Landmark, LoaderCircle, MapPin } from "lucide-react";
import { useCatalogue } from "../hooks/useCatalogue";
import MapWorkspace from "../components/mapWorkspace";
import SearchBar from "../components/searchbar";
import RequestState from "../components/requestState";

const MapView = lazy(() => import("../components/map"));

const Places = () => {
  const navigate = useNavigate();
  const { places, placeTypes, loading, error, loadingMore, hasMorePlaces, loadMorePlaces, retry } = useCatalogue();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);
  const categoryName = (id: string | null) => placeTypes.find((type) => type.id === id)?.name ?? "Place";
  const visible = places.filter((place) => (!category || place.place_type === category) && `${place.name} ${place.description} ${categoryName(place.place_type)}`.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = places.find((place) => place.id === selectedId);

  return <MapWorkspace expanded={expanded} onExpandedChange={setExpanded}
    map={<Suspense fallback={<div className="grid h-full place-items-center bg-map-land text-sm text-secondary-text">Opening the map…</div>}><MapView places={visible} selected={selected ? { kind: "place", id: selected.id } : null} onSelect={(item) => { setSelectedId(item.id); setExpanded(true); }} /></Suspense>}
    header={<><div className="mb-5 hidden tablet:block"><span className="eyebrow text-[10px]">Around the city</span><h1 className="mt-2 text-[25px] font-semibold tracking-[-0.045em]">Explore places</h1><p className="mt-1 text-xs text-secondary-text">Find somewhere to go in Abuja.</p></div><SearchBar value={query} onChange={(value) => { setQuery(value); setSelectedId(null); setExpanded(true); }} onFocus={() => setExpanded(true)} placeholder="Search places" label="Search loaded places in Abuja" />{placeTypes.length > 0 && <div className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Place categories">{[{ id: "", name: "All places" }, ...placeTypes].map((type) => <button key={type.id} className={`min-h-8 shrink-0 rounded-full border px-3 text-[11px] font-medium ${category === type.id ? "border-accent-teal/40 bg-accent-teal-soft text-accent-teal" : "border-divider text-secondary-text hover:bg-page"}`} aria-pressed={category === type.id} onClick={() => { setCategory(type.id); setSelectedId(null); setExpanded(true); }}>{type.name}</button>)}</div>}</>}
    collapsed={<button className="flex min-h-11 w-full items-center justify-between gap-3 text-left" onClick={() => setExpanded(true)}><span><span className="block text-sm font-semibold">{selected?.name ?? "Places around Abuja"}</span><span className="mt-0.5 block text-[11px] text-secondary-text">{selected ? categoryName(selected.place_type) : `${visible.length} places to explore`}</span></span><ChevronRight size={19} className="text-primary" aria-hidden="true" /></button>}
  >
    {selected ? <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 tablet:px-6">
      <button className="mb-4 inline-flex min-h-8 items-center gap-2 text-xs font-medium text-primary" onClick={() => setSelectedId(null)}><ArrowLeft size={15} aria-hidden="true" />Back to places</button>
      <span className="eyebrow block text-[10px]">{categoryName(selected.place_type)}</span><h2 className="mt-2 text-2xl leading-tight font-semibold tracking-[-0.045em]">{selected.name}</h2><p className="mt-3 flex items-center gap-1.5 text-xs text-secondary-text"><MapPin size={13} aria-hidden="true" />Abuja, Nigeria</p><p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-secondary-text">{selected.description}</p>
      <button className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-action text-sm font-semibold text-white hover:bg-action-hover" onClick={() => navigate("/dashboard", { state: { destination: { kind: "place", id: selected.id, name: selected.name, latitude: selected.latitude, longitude: selected.longitude } } })}>Get directions<ArrowUpRight size={18} aria-hidden="true" /></button>
      <button className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-secondary-text hover:text-primary" onClick={() => navigate("/dashboard/contribute", { state: { targetType: "place", targetId: selected.id } })}><Flag size={14} aria-hidden="true" />Report an issue</button>
    </div> : <>
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-divider px-5 py-3.5 tablet:px-6"><h2 className="text-xs font-semibold">{query || category ? "Search results" : "Discover Abuja"}</h2><span className="text-[10px] text-secondary-text">{visible.length} places</span></div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <RequestState loading={loading && !places.length} error={!places.length ? error : null} empty={!loading && !error && !visible.length} title={query || category ? "No matching places loaded" : "More of the city, soon"} description={hasMorePlaces ? "Load more places to expand your search." : "Try a different name or category, or return as the city catalogue grows."} onRetry={retry} />
        {error && places.length > 0 && <p role="alert" className="border-b border-divider px-5 py-3 text-xs leading-relaxed text-secondary-text">{error}<button className="ml-2 font-semibold text-primary underline" onClick={retry}>Retry</button></p>}
        <ul className="divide-y divide-divider/70">{visible.map((place) => <li key={place.id}><button className="flex min-h-[80px] w-full items-center gap-3.5 px-5 py-4 text-left hover:bg-page tablet:px-6" onClick={() => setSelectedId(place.id)}><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-teal-soft text-accent-teal"><Landmark size={19} strokeWidth={1.5} aria-hidden="true" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium leading-snug">{place.name}</span><span className="mt-1 block text-[11px] text-secondary-text">{categoryName(place.place_type)} · Abuja</span></span><ChevronRight size={16} className="shrink-0 text-input-outline" aria-hidden="true" /></button></li>)}</ul>
      </div>
      {hasMorePlaces && <div className="shrink-0 border-t border-divider px-5 py-4 tablet:px-6"><p className="mb-2 text-[11px] text-secondary-text">Search covers the {places.length} loaded places.</p><button className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-divider text-xs font-semibold text-primary hover:bg-page disabled:opacity-50" disabled={loadingMore || loading} onClick={() => void loadMorePlaces()}>{loadingMore && <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />}Load more places</button></div>}
    </>}
  </MapWorkspace>;
};

export default Places;
