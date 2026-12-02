import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router";
import { BusFront, Check, ChevronLeft, ChevronRight, CirclePause, Database, LoaderCircle, MapPin, Pencil, Play, Plus, RefreshCw, Route, Search } from "lucide-react";
import { apiErrorMessage } from "../../common/api";
import { listAdminLookups, listAdminPlaces, listAdminRoutes, listAdminStops, saveAdminPlace, setAdminAvailability } from "../../common/adminCatalogue";
import { formatDuration, formatFare } from "../../common/format";
import CatalogueEditor from "../../components/admin/catalogueEditor";
import type { EditorKind } from "../../components/admin/catalogueEditor";
import RequestState from "../../components/requestState";
import type { AdminPlace, AdminRoute, AdminStop, CatalogueItem, CatalogueLookups, CatalogueTab, LookupItem, LookupKind } from "../../interfaces/adminCatalogue";

const tabs = [ { id: "stops", label: "Stops", icon: BusFront }, { id: "routes", label: "Routes", icon: Route }, { id: "places", label: "Places", icon: MapPin }, { id: "lookups", label: "Lookups", icon: Database } ] as const;
const lookupLabels: Record<LookupKind, string> = { countries: "Countries", cities: "Cities", modes: "Transport modes", types: "Place types" };
const singular: Record<EditorKind, string> = { stops: "stop", routes: "route", places: "place", countries: "country", cities: "city", modes: "transport mode", types: "place type" };
const emptyLookups: CatalogueLookups = { countries: [], cities: [], modes: [], types: [] };
const lookupKinds: LookupKind[] = ["countries", "cities", "modes", "types"];
const uuidPattern = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
const smallButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-divider px-3 text-xs font-medium transition-colors hover:bg-page disabled:opacity-50 disabled:cursor-default";
const inputClass = "min-h-11 w-full rounded-lg border border-divider bg-surface px-3 text-sm outline-none focus:border-primary focus:ring-3 focus:ring-primary/10";
type EditorState = { kind: EditorKind; item?: CatalogueItem | LookupItem; byReference?: boolean };

const AdminCatalogue = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = tabs.find((entry) => entry.id === searchParams.get("tab"))?.id ?? "stops";
  const requestedPage = Number(searchParams.get("page") ?? 0);
  const page = Number.isSafeInteger(requestedPage) && requestedPage >= 0 ? requestedPage : 0;
  const cityId = searchParams.get("city") ?? "";
  const [lookupKind, setLookupKind] = useState<LookupKind>("countries");
  const [lookups, setLookups] = useState<CatalogueLookups>(emptyLookups);
  const [lookupLoading, setLookupLoading] = useState(true);
  const [lookupError, setLookupError] = useState("");
  const [lookupRevision, setLookupRevision] = useState(0);
  const [lookupMore, setLookupMore] = useState<Record<LookupKind, boolean>>({ countries: false, cities: false, modes: false, types: false });
  const [loadingLookupKind, setLoadingLookupKind] = useState<LookupKind | null>(null);
  const [rows, setRows] = useState<CatalogueItem[]>([]);
  const [rowsKey, setRowsKey] = useState("");
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const viewKey = `${tab}:${page}:${cityId}:${revision}`;
  const rowsAreCurrent = rowsKey === viewKey;
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [showRestore, setShowRestore] = useState(false);
  const [routeStops, setRouteStops] = useState<AdminStop[]>([]);
  const [moreRouteStops, setMoreRouteStops] = useState(true);
  const [loadingRouteStops, setLoadingRouteStops] = useState(false);
  const [routeStopsError, setRouteStopsError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const lookupRequestRef = useRef<AbortController | null>(null);
  const stopsRequestRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  const lookupBusyRef = useRef(false);
  const stopsBusyRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLookupLoading(true); setLookupError("");
      const result = await Promise.allSettled([
        listAdminLookups("countries", 0, controller.signal), listAdminLookups("cities", 0, controller.signal),
        listAdminLookups("modes", 0, controller.signal), listAdminLookups("types", 0, controller.signal),
      ]);
      if (controller.signal.aborted) return;
      setLookups({ countries: result[0].status === "fulfilled" ? result[0].value : [], cities: result[1].status === "fulfilled" ? result[1].value : [], modes: result[2].status === "fulfilled" ? result[2].value : [], types: result[3].status === "fulfilled" ? result[3].value : [] });
      setLookupMore(Object.fromEntries(lookupKinds.map((kind, index) => [kind, result[index].status === "fulfilled" && result[index].value.length === 100])) as Record<LookupKind, boolean>);
      const failure = result.find((entry) => entry.status === "rejected");
      if (failure?.status === "rejected") setLookupError(apiErrorMessage(failure.reason));
      setLookupLoading(false);
    };
    void load();
    return () => controller.abort();
  }, [lookupRevision]);

  useEffect(() => {
    if (tab === "lookups") return;
    const controller = new AbortController();
    const load = async () => {
      setLoading(true); setError("");
      try {
        const data = tab === "stops" ? await listAdminStops(page * 20, cityId, 21, controller.signal) : tab === "places" ? await listAdminPlaces(page * 20, cityId, 21, controller.signal) : await listAdminRoutes(page * 20, controller.signal);
        if (!controller.signal.aborted) { setRows(data.slice(0, 20)); setHasNext(data.length > 20); setRowsKey(viewKey); }
      } catch (failure) { if (!controller.signal.aborted) { setError(apiErrorMessage(failure)); setRows([]); setRowsKey(viewKey); } }
      finally { if (!controller.signal.aborted) setLoading(false); }
    };
    void load();
    return () => controller.abort();
  }, [tab, page, cityId, viewKey]);

  useEffect(() => () => { requestRef.current?.abort(); lookupRequestRef.current?.abort(); stopsRequestRef.current?.abort(); stopsBusyRef.current = false; }, []);

  const changeView = (next: CatalogueTab, nextCity = "") => {
    setSearchParams({ tab: next, ...(nextCity ? { city: nextCity } : {}) });
    setQuery(""); setMessage(""); setActionError(""); setShowRestore(false);
  };
  const goToPage = (next: number) => setSearchParams({ tab, ...(cityId ? { city: cityId } : {}), ...(next ? { page: String(next) } : {}) });
  const loadMoreLookups = async () => {
    if (lookupBusyRef.current) return;
    const kind = lookupKind;
    const controller = new AbortController(); lookupRequestRef.current = controller;
    lookupBusyRef.current = true; setLoadingLookupKind(kind); setLookupError("");
    try {
      const items = await listAdminLookups(kind, lookups[kind].length, controller.signal);
      if (!controller.signal.aborted) {
        setLookups((current) => ({ ...current, [kind]: [...current[kind], ...items.filter((item) => !current[kind].some((existing) => existing.id === item.id))] }));
        setLookupMore((current) => ({ ...current, [kind]: items.length === 100 }));
      }
    } catch (failure) { if (!controller.signal.aborted) setLookupError(apiErrorMessage(failure)); }
    finally { if (!controller.signal.aborted) { lookupBusyRef.current = false; setLoadingLookupKind(null); } }
  };
  const loadRouteStops = useCallback(async () => {
    if (stopsBusyRef.current) return;
    const controller = new AbortController(); stopsRequestRef.current = controller;
    stopsBusyRef.current = true; setLoadingRouteStops(true); setRouteStopsError("");
    try {
      const data = await listAdminStops(routeStops.length, undefined, 100, controller.signal);
      if (!controller.signal.aborted) { setRouteStops((current) => [...current, ...data.filter((stop) => !current.some((existing) => existing.id === stop.id))]); setMoreRouteStops(data.length === 100); }
    } catch (failure) { if (!controller.signal.aborted) setRouteStopsError(apiErrorMessage(failure)); }
    finally { if (!controller.signal.aborted) { stopsBusyRef.current = false; setLoadingRouteStops(false); } }
  }, [routeStops.length]);
  useEffect(() => {
    const load = async () => {
      if (tab === "routes" && !routeStops.length) await loadRouteStops();
    };
    void load();
  }, [tab, routeStops.length, loadRouteStops]);
  const openEditor = (state: EditorState) => {
    setEditor(state); setActionError("");
    if (state.kind === "routes" && !routeStops.length && !loadingRouteStops) void loadRouteStops();
  };
  const onSaved = (item: CatalogueItem | LookupItem) => {
    if (!editor) return;
    const { kind } = editor;
    setMessage(`${singular[kind][0].toUpperCase()}${singular[kind].slice(1)} ${editor.item || editor.byReference ? "updated" : "added"}.`);
    if (lookupKinds.includes(kind as LookupKind)) {
      const key = kind as LookupKind;
      setLookups((current) => ({ ...current, [key]: [...current[key].filter((entry) => entry.id !== item.id), item].sort((a, b) => ("name" in a ? a.name : "").localeCompare("name" in b ? b.name : "")) }));
    } else {
      if (kind === "stops" && "latitude" in item) setRouteStops((current) => current.length ? [...current.filter((entry) => entry.id !== item.id), item as AdminStop].sort((a, b) => a.name.localeCompare(b.name)) : current);
      setRevision((current) => current + 1);
    }
    setEditor(null);
  };
  const setAvailability = async (kind: "stops" | "routes" | "places", item: CatalogueItem, active: boolean) => {
    if (busyRef.current) return;
    const label = "name" in item ? item.name : "this route";
    if (!active && !window.confirm(`Make ${label} unavailable to travellers?`)) return;
    const controller = new AbortController(); requestRef.current = controller;
    busyRef.current = true; setPendingId(item.id); setActionError(""); setMessage("");
    try {
      if (kind === "places") {
        const place = item as AdminPlace;
        await saveAdminPlace({ name: place.name, latitude: place.latitude, longitude: place.longitude, description: place.description, city: place.city, country: place.country, place_type: place.place_type, is_active: active }, place.id, controller.signal);
      } else await setAdminAvailability(kind, item.id, active, controller.signal);
      if (!controller.signal.aborted) {
        setMessage(`${label[0].toUpperCase()}${label.slice(1)} ${active ? "activated" : "deactivated"}.`);
        if (kind === "stops" && !active) setRouteStops((current) => current.filter((stop) => stop.id !== item.id));
        setRevision((current) => current + 1);
      }
    } catch (failure) { if (!controller.signal.aborted) setActionError(apiErrorMessage(failure)); }
    finally { if (!controller.signal.aborted) { busyRef.current = false; setPendingId(null); } }
  };
  const restoreStop = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = String(new FormData(event.currentTarget).get("reference") ?? "").trim();
    if (busyRef.current) return;
    const controller = new AbortController(); requestRef.current = controller;
    busyRef.current = true; setPendingId(id); setActionError(""); setMessage("");
    try {
      await setAdminAvailability("stops", id, true, controller.signal);
      if (!controller.signal.aborted) { setMessage("Stop activated. It is available in the active catalogue again."); setShowRestore(false); setRevision((current) => current + 1); }
    } catch (failure) { if (!controller.signal.aborted) setActionError(apiErrorMessage(failure)); }
    finally { if (!controller.signal.aborted) { busyRef.current = false; setPendingId(null); } }
  };

  const routeName = (id: string) => routeStops.find((stop) => stop.id === id)?.name ?? `Stop · ${id.slice(0, 8)}`;
  const visibleRows = rowsAreCurrent ? rows.filter((item) => ("name" in item ? `${item.name} ${item.id}` : `${item.id} ${routeName(item.start)} ${routeName(item.end)}`).toLowerCase().includes(query.trim().toLowerCase())) : [];
  const visibleLookups = lookups[lookupKind].filter((item) => `${item.name} ${item.id}`.toLowerCase().includes(query.trim().toLowerCase()));
  const activeKind = tab === "lookups" ? lookupKind : tab;
  const listLoading = tab === "lookups" ? lookupLoading : loading || !rowsAreCurrent;
  const listError = tab === "lookups" || !rowsAreCurrent ? "" : error;

  return <div className="w-full">
    <header className="flex flex-wrap items-start justify-between gap-5">
      <div><span className="eyebrow">City operations</span><h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Catalogue</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary-text">Keep boarding points, routes, and places useful and up to date.</p></div>
      <button type="button" disabled={lookupLoading || Boolean(lookupError)} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-white hover:bg-action-hover disabled:opacity-50" onClick={() => openEditor({ kind: activeKind })}><Plus size={17} aria-hidden="true" />Add {singular[activeKind]}</button>
    </header>
    <nav aria-label="Catalogue sections" className="mt-7 flex gap-1 overflow-x-auto border-b border-divider">{tabs.map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-current={tab === id ? "page" : undefined} onClick={() => changeView(id)} className={`inline-flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium ${tab === id ? "border-primary text-primary" : "border-transparent text-secondary-text hover:text-primary"}`}><Icon size={17} strokeWidth={1.7} aria-hidden="true" />{label}</button>)}</nav>
    {lookupError && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error-border bg-error-bg px-4 py-3 text-xs text-error-text"><p>Some catalogue options could not load. {lookupError}</p><button type="button" onClick={() => setLookupRevision((current) => current + 1)} className="inline-flex min-h-9 items-center gap-2 font-semibold"><RefreshCw size={14} aria-hidden="true" />Retry options</button></div>}
    {message && <p role="status" className="mt-5 flex items-start gap-2 rounded-xl bg-success-bg px-4 py-3 text-sm text-success-text"><Check size={17} className="mt-0.5 shrink-0" aria-hidden="true" />{message}</p>}
    {actionError && <p role="alert" className="mt-5 rounded-xl bg-error-bg px-4 py-3 text-sm text-error-text">{actionError}</p>}
    {tab === "routes" && routeStopsError && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-divider bg-surface px-4 py-3 text-xs text-secondary-text"><p>Stop names could not load. Route references are shown instead.</p><button type="button" onClick={() => void loadRouteStops()} disabled={loadingRouteStops} className="min-h-9 font-medium text-primary disabled:opacity-50">Try loading names again</button></div>}
    <section className="mt-5 overflow-hidden rounded-2xl border border-divider bg-surface" aria-label={tab === "lookups" ? lookupLabels[lookupKind] : tab}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider p-4 tablet:p-5">
        <div className="min-w-[140px]"><h2 className="text-sm font-semibold">{tab === "stops" ? "Active stops" : tab === "places" ? "Active places" : tab === "routes" ? "All routes" : lookupLabels[lookupKind]}</h2><p className="mt-1 text-[11px] leading-relaxed text-secondary-text">{tab === "stops" || tab === "places" ? "Only published, active entries appear in this list." : tab === "routes" ? "Active and inactive routes, in one direction." : "Shared options used throughout the catalogue."}</p></div>
        <div className="flex w-full flex-wrap gap-2 tablet:w-auto">
          {tab === "lookups" ? <select aria-label="Lookup collection" value={lookupKind} onChange={(event) => { setLookupKind(event.target.value as LookupKind); setQuery(""); }} className={`${inputClass} flex-1 tablet:w-44 tablet:flex-none`}>{lookupKinds.map((kind) => <option value={kind} key={kind}>{lookupLabels[kind]}</option>)}</select> : tab !== "routes" && <select aria-label="Filter catalogue by city" value={cityId} onChange={(event) => changeView(tab, event.target.value)} className={`${inputClass} flex-1 tablet:w-40 tablet:flex-none`}><option value="">All cities</option>{lookups.cities.map((city) => <option value={city.id} key={city.id}>{city.name}</option>)}</select>}
          <div className="relative min-w-[170px] flex-1 tablet:w-52 tablet:flex-none"><Search size={15} className="pointer-events-none absolute top-3.5 left-3 text-secondary-text" aria-hidden="true" /><input aria-label="Search entries on this page" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this page" className={`${inputClass} pl-9`} /></div>
          {tab !== "lookups" && <button type="button" aria-label="Refresh this page" title="Refresh this page" disabled={listLoading} className={`${smallButton} px-3`} onClick={() => setRevision((current) => current + 1)}><RefreshCw size={15} className={listLoading ? "animate-spin motion-reduce:animate-none" : ""} aria-hidden="true" /></button>}
        </div>
      </div>
      <RequestState loading={listLoading} error={listError} empty={!listLoading && !listError && !(tab === "lookups" ? visibleLookups.length : visibleRows.length)} title={query ? "No matching entries on this page" : "No entries here yet"} description={query ? "Try another name or reference, or move to another page." : "Add an entry to keep the city catalogue growing."} onRetry={() => setRevision((current) => current + 1)} />
      {!listLoading && !listError && <div className="divide-y divide-divider">{tab === "lookups" ? visibleLookups.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-4 p-4 tablet:px-5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-page text-primary"><Database size={18} strokeWidth={1.6} aria-hidden="true" /></span><div className="min-w-0 flex-1"><h3 className="text-sm font-medium">{item.name}</h3>{"country" in item && typeof item.country === "string" && <p className="mt-1 text-xs text-secondary-text">{lookups.countries.find((country) => country.id === item.country)?.name ?? item.country}</p>}{"description" in item && typeof item.description === "string" && <p className="mt-1 max-w-2xl text-xs leading-relaxed text-secondary-text">{item.description}</p>}<p className="mt-1 truncate font-mono text-[10px] text-secondary-text" title={item.id}>{item.id}</p></div><button type="button" className={smallButton} disabled={Boolean(lookupError)} onClick={() => openEditor({ kind: lookupKind, item })}><Pencil size={14} aria-hidden="true" />Edit</button></div>) : visibleRows.map((item) => {
        const route = tab === "routes" ? item as AdminRoute : null;
        const location = tab !== "routes" ? item as AdminStop | AdminPlace : null;
        const Icon = tab === "stops" ? BusFront : tab === "places" ? MapPin : Route;
        return <article key={item.id} className="flex flex-wrap items-start gap-3 p-4 tablet:items-center tablet:gap-4 tablet:px-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-selected-item text-primary"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1"><h3 className={`text-sm font-medium ${route ? "break-words" : ""}`}>{route ? <>{routeName(route.start)}<span className="mx-2 text-secondary-text">→</span>{routeName(route.end)}</> : location?.name}</h3><p className="mt-1 text-xs leading-relaxed text-secondary-text">{route ? `${formatFare(route.price)} · ${formatDuration(route.time)} · ${route.transport_modes.map((mode) => mode.name).join(", ")}` : location ? `${lookups.cities.find((city) => city.id === location.city)?.name ?? "City reference: " + location.city} · ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}` : ""}</p><p className="mt-1 truncate font-mono text-[10px] text-secondary-text" title={item.id}>{item.id}</p></div>
          <span className={`mt-1 rounded-full px-2.5 py-1 text-[10px] font-medium ${item.is_active ? "bg-success-bg text-success-text" : "bg-page text-secondary-text"}`}>{item.is_active ? "Active" : "Inactive"}</span>
          <div className="ml-[52px] flex gap-2 tablet:ml-0"><button type="button" className={smallButton} disabled={Boolean(pendingId) || lookupLoading || Boolean(lookupError)} onClick={() => openEditor({ kind: tab as "stops" | "routes" | "places", item })}><Pencil size={14} aria-hidden="true" />Edit</button><button type="button" disabled={Boolean(pendingId)} className={`${smallButton} ${item.is_active ? "text-secondary-text" : "text-primary"}`} onClick={() => void setAvailability(tab as "stops" | "routes" | "places", item, !item.is_active)}>{pendingId === item.id ? <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : item.is_active ? <CirclePause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}{item.is_active ? "Deactivate" : "Activate"}</button></div>
        </article>;
      })}</div>}
      {tab === "lookups" ? lookupMore[lookupKind] && <footer className="border-t border-divider px-5 py-4"><button type="button" className={smallButton} disabled={Boolean(loadingLookupKind)} onClick={() => void loadMoreLookups()}>{loadingLookupKind && <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}Load more {lookupLabels[lookupKind].toLowerCase()}</button></footer> : <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-4 py-4 tablet:px-5"><p className="text-xs text-secondary-text">Page {page + 1} · up to 20 entries</p><div className="flex gap-2"><button type="button" disabled={listLoading || page === 0} className={smallButton} onClick={() => goToPage(page - 1)}><ChevronLeft size={15} aria-hidden="true" />Previous</button><button type="button" disabled={listLoading || !hasNext || Boolean(listError)} className={smallButton} onClick={() => goToPage(page + 1)}>Next<ChevronRight size={15} aria-hidden="true" /></button></div></footer>}
    </section>
    {tab === "stops" && <section className="mt-5 rounded-xl border border-divider bg-surface px-4 py-3"><button type="button" className="min-h-10 text-xs font-medium text-primary" aria-expanded={showRestore} onClick={() => setShowRestore((current) => !current)}>Restore an inactive stop by reference</button>{showRestore && <form className="mt-2 flex flex-wrap items-end gap-3 pb-2" onSubmit={restoreStop}><label className="min-w-[200px] flex-1 text-xs text-secondary-text">Stop reference<input name="reference" required pattern={uuidPattern} placeholder="Paste the stop reference (UUID)" className={`${inputClass} mt-2 font-mono text-xs`} disabled={Boolean(pendingId)} /></label><button type="submit" className={`${smallButton} min-h-11 text-primary`} disabled={Boolean(pendingId)}>{pendingId && <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}Activate stop</button><p className="w-full text-[11px] leading-relaxed text-secondary-text">Use the saved reference from a previous edit or the audit log. The stop will become available to travellers again.</p></form>}</section>}
    {tab === "places" && <p className="mt-4 text-xs leading-relaxed text-secondary-text">Need to update an inactive place? <button type="button" className="min-h-10 font-medium text-primary underline-offset-4 hover:underline disabled:opacity-50" disabled={lookupLoading || Boolean(lookupError)} onClick={() => openEditor({ kind: "places", byReference: true })}>Update by reference</button></p>}
    {editor && <CatalogueEditor key={`${editor.kind}-${editor.item?.id ?? (editor.byReference ? "reference" : "new")}`} {...editor} lookups={lookups} stops={routeStops} moreStops={moreRouteStops} stopsLoading={loadingRouteStops} stopsError={routeStopsError} onLoadStops={() => void loadRouteStops()} onClose={() => setEditor(null)} onSaved={onSaved} />}
  </div>;
};

export default AdminCatalogue;
