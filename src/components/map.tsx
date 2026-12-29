import { useEffect, useMemo, useRef, useState } from "react";
import { BusFront, LoaderCircle, LocateFixed, MapPin, Minus, Plus, RotateCcw } from "lucide-react";
import { loadMapEngine } from "../common/mapEngine";
import { getJourneyStops } from "../common/journeyStops";
import { journeyLeg } from "../common/journeyLeg";
import type { LeafletMap, MapEngine } from "../common/mapEngine";
import type { Coordinates, MapSelection, Place, RouteBlock, TransitStop } from "../interfaces/transit";

type MapProps = {
  stops?: TransitStop[];
  places?: Place[];
  selected?: MapSelection | null;
  onSelect?: (selection: MapSelection) => void;
  blocks?: RouteBlock[];
  /** Called with the user's position after they ask to see it. */
  onLocate?: (position: { latitude: number; longitude: number }) => void;
};

const EMPTY_STOPS: TransitStop[] = [];
const EMPTY_PLACES: Place[] = [];
const EMPTY_BLOCKS: RouteBlock[] = [];
const ABUJA: Coordinates = [9.09, 7.42];
const featured = /kubwa|berger|jabi|wuse|gwarinpa|mabushi|nyanya|area 1/i;

const controlClass = "map-float app-icon-button tablet:size-11";
const ROUTE = "#1A56E8";
const WALK = "#596075";
const HALO = "#FFFFFF";

// How much of the map the panel covers: the bottom sheet on phones, the floating side panel otherwise.
const coveredArea = (element: HTMLElement) => {
  const styles = getComputedStyle(element);
  const inset = (name: string) => parseFloat(styles.getPropertyValue(name)) || 0;
  return window.matchMedia("(max-width: 759px)").matches
    ? { left: 0, bottom: inset("--map-bottom-inset") }
    : { left: inset("--map-left-inset"), bottom: 0 };
};

const Pin = ({ className, color }: { className: string; color: string }) => (
  <svg viewBox="-18 -43 36 46" className={`map-pin ${className}`}>
    <ellipse cx="0" cy="0" rx="7" ry="2.5" fill="#0A1230" opacity=".25" />
    <path d="M0 0C-5 -8 -15 -14 -15 -25A15 15 0 0 1 15 -25C15 -14 5 -8 0 0Z" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
    <circle cy="-24" r="6" fill="#FFFFFF" />
  </svg>
);

const MapView = ({ stops = EMPTY_STOPS, places = EMPTY_PLACES, selected = null, onSelect, blocks = EMPTY_BLOCKS, onLocate }: MapProps) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const templatesRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const engineRef = useRef<MapEngine | null>(null);
  const onSelectRef = useRef(onSelect);
  const fittedRef = useRef(false);
  const selectionRef = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [tileError, setTileError] = useState(false);
  const [locating, setLocating] = useState(false);
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [revision, setRevision] = useState(0);
  const journeyStops = useMemo(() => getJourneyStops(blocks), [blocks]);

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    const start = async () => {
      try {
        const engine = await loadMapEngine();
        if (cancelled || !elementRef.current) return;
        const map = engine.map(elementRef.current, { center: ABUJA, zoom: 12, zoomControl: false, scrollWheelZoom: true });
        map.attributionControl.setPrefix(false);
        engine.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19, minZoom: 3, keepBuffer: 1, updateWhenIdle: true,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).on("tileerror", () => { if (!cancelled) setTileError(true); }).on("tileload", () => { if (!cancelled) setTileError(false); }).addTo(map);
        mapRef.current = map;
        engineRef.current = engine;
        observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
        observer.observe(elementRef.current);
        setError("");
        setReady(true);
      } catch (error) {
        if (!cancelled) setError(error instanceof Error ? error.message : "The map couldn’t load.");
      }
    };
    void start();
    return () => {
      cancelled = true;
      observer?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [revision]);

  useEffect(() => {
    const map = mapRef.current;
    const engine = engineRef.current;
    if (!ready || !map || !engine) return;
    const layer = engine.layerGroup().addTo(map);
    // Beside a route, the other stops shrink back, and the route's own stops are drawn with it.
    const onRoute = new Set(journeyStops.map((stop) => stop.coordinates.join()));
    const draw = () => {
      layer.clearLayers();
      const cells = new Set<string>();
      const items = [
        ...stops.map((stop) => ({ ...stop, kind: "stop" as const })),
        ...places.map((place) => ({ ...place, kind: "place" as const })),
      ].sort((a, b) => Number(selected?.id === b.id) - Number(selected?.id === a.id) || Number(featured.test(b.name)) - Number(featured.test(a.name)));
      items.forEach((item) => {
        const coordinates: Coordinates = [item.latitude, item.longitude];
        if (onRoute.has(coordinates.join()) || !map.getBounds().contains(coordinates)) return;
        const point = map.latLngToContainerPoint(coordinates);
        const cell = `${Math.floor(point.x / 48)}:${Math.floor(point.y / 52)}`;
        
        if (cells.has(cell) && selected?.id !== item.id) return;
        cells.add(cell);
        const active = selected?.id === item.id && selected.kind === item.kind;
        const template = templatesRef.current?.querySelector(item.kind === "stop" ? ".map-stop" : ".map-place");
        
        if (!template) return;
        const html = template.cloneNode(true) as HTMLElement;
        html.classList.toggle("is-selected", active);
        html.classList.toggle("is-small", onRoute.size > 0);
        const marker = engine.marker(coordinates, {
          icon: engine.divIcon({ html, className: "transit-map-marker", iconSize: [44, 44], iconAnchor: [22, 22], tooltipAnchor: [0, active ? -20 : -13] }),
          title: item.name, alt: item.name, keyboard: true, zIndexOffset: active ? 1000 : 0,
        });
        
        const label = document.createElement("span");
        label.textContent = item.name;
        marker.bindTooltip(label, { direction: "top", permanent: active, className: "transit-map-label" });
        marker.on("click", () => onSelectRef.current?.({ kind: item.kind, id: item.id }));
        marker.addTo(layer);
      });
    };
    
    draw();
    map.on("moveend zoomend", draw);
    return () => { map.off("moveend zoomend", draw); layer.clearLayers(); layer.remove(); };
  }, [ready, stops, places, selected, journeyStops]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || fittedRef.current || blocks.length || selected || !stops.length && !places.length) return;
    const { left, bottom } = coveredArea(map.getContainer());
    map.fitBounds([...stops, ...places].map((item) => [item.latitude, item.longitude]), { paddingTopLeft: [left + 45, bottom ? 90 : 45], paddingBottomRight: [bottom ? 45 : 80, bottom + 30], maxZoom: 13, animate: false });
    // A phone fits the whole city only by zooming too far out to read, so open on the middle of it instead.
    if (bottom && map.getZoom() < 12) {
      const middle = (key: "latitude" | "longitude") => [...stops, ...places].reduce((sum, item) => sum + item[key], 0) / (stops.length + places.length);
      map.setView([middle("latitude"), middle("longitude")], 12, { animate: false });
      map.panBy([0, bottom / 2], { animate: false });
    }
    fittedRef.current = true;
  }, [ready, stops, places, blocks.length, selected]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !selected) { selectionRef.current = null; return; }
    const key = `${selected.kind}:${selected.id}`;
    
    if (selectionRef.current === key) return;
    const item = (selected.kind === "stop" ? stops : places).find((candidate) => candidate.id === selected.id);
    
    if (!item) return;
    map.setView([item.latitude, item.longitude], Math.max(map.getZoom(), 15), { animate: false });
    // Centre it in the part of the map the panel leaves free.
    const { left, bottom } = coveredArea(map.getContainer());
    map.panBy([-left / 2, bottom / 2], { animate: false });
    selectionRef.current = key;
  }, [ready, selected, stops, places]);

  useEffect(() => {
    const map = mapRef.current;
    const engine = engineRef.current;
    
    if (!ready || !map || !engine || !elementRef.current || !blocks.length) return;
    const layer = engine.layerGroup().addTo(map);
    const allPoints: Coordinates[] = journeyStops.map((stop) => stop.coordinates);
    blocks.forEach((block) => {
      if (block.route_geometry.length < 2) return;
      const walk = journeyLeg(block).walking;
      engine.polyline(block.route_geometry, { color: HALO, weight: 10 }).addTo(layer);
      engine.polyline(block.route_geometry, { color: walk ? WALK : ROUTE, weight: walk ? 4 : 6, dashArray: walk ? "5 8" : undefined, lineCap: "round" }).addTo(layer);
      allPoints.push(...block.route_geometry);
    });
    journeyStops.forEach((stop) => {
      const template = templatesRef.current?.querySelector(stop.isOrigin ? ".map-start" : stop.isDestination ? ".map-end" : ".map-stopover");
      if (!template) return;
      const html = template.cloneNode(true) as HTMLElement;
      const position = stop.isOrigin && stop.isDestination ? "Start and finish" : stop.isOrigin ? "Start" : stop.isDestination ? "Finish" : "Stop";
      const title = `${stop.orders.join(", ")} · ${stop.name} (${position.toLowerCase()})`;
      const label = document.createElement("span");
      label.textContent = title;
      engine.marker(stop.coordinates, {
        icon: engine.divIcon(stop.isOrigin || stop.isDestination
          ? { html, className: "transit-map-marker", iconSize: [36, 46], iconAnchor: [18, 43], tooltipAnchor: [0, -40] }
          : { html, className: "transit-map-marker", iconSize: [44, 44], iconAnchor: [22, 22], tooltipAnchor: [0, -8] }),
        title, alt: title, keyboard: true, zIndexOffset: stop.isOrigin || stop.isDestination ? 2200 : 2000,
      }).bindTooltip(label, { direction: "top", className: "transit-map-label" }).addTo(layer);
    });
    if (allPoints.length) {
      const { left, bottom } = coveredArea(elementRef.current);
      map.fitBounds(allPoints, { paddingTopLeft: [left + 50, bottom ? 90 : 70], paddingBottomRight: [bottom ? 30 : 90, bottom + 34], maxZoom: 15, animate: false });
    }
    return () => { layer.clearLayers(); layer.remove(); };
  }, [ready, blocks, journeyStops]);

  useEffect(() => {
    const map = mapRef.current;
    const engine = engineRef.current;
    const template = templatesRef.current?.querySelector(".map-you");
    if (!ready || !map || !engine || !template || !position) return;
    const marker = engine.marker(position, {
      icon: engine.divIcon({ html: template.cloneNode(true), className: "transit-map-marker", iconSize: [52, 52], iconAnchor: [26, 26] }),
      title: "You are here", alt: "You are here", keyboard: false, zIndexOffset: 1500,
    }).addTo(map);
    return () => marker.remove();
  }, [ready, position]);

  const locate = () => {
    if (!navigator.geolocation) { setLocationError("Location isn’t available in this browser."); return; }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const map = mapRef.current;
      if (map) {
        const { left, bottom } = coveredArea(map.getContainer());
        map.setView([coords.latitude, coords.longitude], 16, { animate: false });
        map.panBy([-left / 2, bottom / 2], { animate: false });
      }
      setPosition([coords.latitude, coords.longitude]);
      onLocate?.({ latitude: coords.latitude, longitude: coords.longitude });
      setLocating(false);
    }, () => { setLocating(false); setLocationError("We couldn’t access your location. You can still search for a stop."); }, { timeout: 10000 });
  };

  return (
    <div className="transit-map relative isolate h-full min-h-0 w-full bg-map-land" role="region" aria-label="Interactive map of Abuja">
      <div ref={templatesRef} hidden aria-hidden="true">
        <span className="map-point map-stop"><BusFront size={13} strokeWidth={2.4} /></span>
        <span className="map-point map-place"><MapPin size={13} strokeWidth={2.4} /></span>
        <Pin className="map-start" color="#1B9356" />
        <span className="map-stopover" />
        <Pin className="map-end" color="#E5484D" />
        <span className="map-you" />
      </div>
      <div ref={elementRef} className="absolute inset-0 z-0 h-full w-full" />
      {!ready && <div className="absolute inset-0 z-10 grid grid-rows-[40%_60%] place-items-center bg-map-land px-8 text-center tablet:grid-rows-1 tablet:pl-(--map-left-inset)">
        {error ? <div><p className="max-w-xs text-sm leading-relaxed text-secondary-text" role="alert">{error}</p><button className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary" onClick={() => { setError(""); setRevision((value) => value + 1); }}><RotateCcw size={16} aria-hidden="true" />Try again</button></div> : <p className="flex items-center gap-2 text-sm text-secondary-text" role="status"><LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Opening the map…</p>}
      </div>}
      {/* Phones zoom by pinching, so only the location button shows there, and only beside a map with room for it. */}
      <div className="absolute top-[72px] right-4 z-20 flex flex-col gap-2 max-tablet:in-data-[sheet=journey]:top-4 max-tablet:in-data-[sheet=places]:hidden max-tablet:in-data-[sheet=point]:hidden tablet:top-5 tablet:right-5">
        <button className={`${controlClass} max-tablet:hidden`} aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn()}><Plus size={18} aria-hidden="true" /></button>
        <button className={`${controlClass} max-tablet:hidden`} aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut()}><Minus size={18} aria-hidden="true" /></button>
        <button className={`${controlClass} text-primary! disabled:opacity-60`} aria-label="Show my location" disabled={locating || !ready} onClick={locate}>{locating ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <LocateFixed size={19} aria-hidden="true" />}</button>
      </div>
      {(locationError || tileError) && <p role="alert" className="absolute top-[120px] right-4 left-4 z-20 rounded-2xl bg-surface p-3 text-xs leading-relaxed text-secondary-text shadow-[0_2px_10px_rgba(10,18,48,.16)] tablet:top-5 tablet:right-[78px] tablet:left-auto tablet:max-w-xs">{locationError || "Map tiles couldn’t load. Stops and routes are still available."}</p>}
    </div>
  );
};

export default MapView;
