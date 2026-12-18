import { useEffect, useMemo, useRef, useState } from "react";
import { BusFront, Flag, LoaderCircle, LocateFixed, MapPin, Minus, Plus, RotateCcw } from "lucide-react";
import { loadMapEngine } from "../common/mapEngine";
import { getJourneyStops } from "../common/journeyStops";
import { journeyLeg } from "../common/journeyLeg";
import type { LeafletMap, MapEngine } from "../common/mapEngine";
import type { Coordinates, MapSelection, Place, RouteBlock, TransitStop } from "../interfaces/transit";
import BusStopIcon from "./busStopIcon";
import { useTheme } from "../hooks/useTheme";

type MapProps = {
  stops?: TransitStop[];
  places?: Place[];
  selected?: MapSelection | null;
  onSelect?: (selection: MapSelection) => void;
  blocks?: RouteBlock[];
};

const EMPTY_STOPS: TransitStop[] = [];
const EMPTY_PLACES: Place[] = [];
const EMPTY_BLOCKS: RouteBlock[] = [];
const ABUJA: Coordinates = [9.09, 7.42];
const featured = /kubwa|berger|jabi|wuse|gwarinpa|mabushi|nyanya|area 1/i;

const MapView = ({ stops = EMPTY_STOPS, places = EMPTY_PLACES, selected = null, onSelect, blocks = EMPTY_BLOCKS }: MapProps) => {
  const { resolvedTheme } = useTheme();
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
  const [revision, setRevision] = useState(0);
  const journeyStops = useMemo(() => getJourneyStops(blocks), [blocks]);
  const lastStop = journeyStops.reduce((last, stop) => Math.max(last, ...stop.orders), 0);

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    const start = async () => {
      try {
        const engine = await loadMapEngine();
        if (cancelled || !elementRef.current) return;
        const map = engine.map(elementRef.current, { center: ABUJA, zoom: 12, zoomControl: false, scrollWheelZoom: true });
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
    if (!ready || !map || !engine || blocks.length) return;
    const layer = engine.layerGroup().addTo(map);
    const draw = () => {
      layer.clearLayers();
      const cells = new Set<string>();
      const items = [
        ...stops.map((stop) => ({ ...stop, kind: "stop" as const })),
        ...places.map((place) => ({ ...place, kind: "place" as const })),
      ].sort((a, b) => Number(selected?.id === b.id) - Number(selected?.id === a.id) || Number(featured.test(b.name)) - Number(featured.test(a.name)));
      items.forEach((item) => {
        const coordinates: Coordinates = [item.latitude, item.longitude];
        if (!map.getBounds().contains(coordinates)) return;
        const point = map.latLngToContainerPoint(coordinates);
        const cell = `${Math.floor(point.x / 48)}:${Math.floor(point.y / 52)}`;
        
        if (cells.has(cell) && selected?.id !== item.id) return;
        cells.add(cell);
        const active = selected?.id === item.id && selected.kind === item.kind;
        const template = templatesRef.current?.querySelector(item.kind === "stop" ? ".bus-stop-sign" : ".place-map-pin");
        
        if (!template) return;
        const html = template.cloneNode(true) as HTMLElement;
        html.classList.toggle("is-selected", active);
        const marker = engine.marker(coordinates, {
          icon: engine.divIcon({ html, className: "transit-map-marker", iconSize: item.kind === "stop" ? [44, 44] : [44, 52], iconAnchor: item.kind === "stop" ? [22, 38] : [22, 48], tooltipAnchor: item.kind === "stop" ? [0, -35] : [0, -43] }),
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
  }, [ready, stops, places, selected, blocks.length]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || fittedRef.current || blocks.length || selected || !stops.length && !places.length) return;
    map.fitBounds([...stops, ...places].map((item) => [item.latitude, item.longitude]), { padding: [45, 45], maxZoom: 13, animate: false });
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
    if (window.matchMedia("(max-width: 759px)").matches) map.panBy([0, map.getSize().y * 0.18], { animate: false });
    selectionRef.current = key;
  }, [ready, selected, stops, places]);

  useEffect(() => {
    const map = mapRef.current;
    const engine = engineRef.current;
    
    if (!ready || !map || !engine || !elementRef.current || !blocks.length) return;
    const layer = engine.layerGroup().addTo(map);
    const allPoints: Coordinates[] = journeyStops.map((stop) => stop.coordinates);
    const colors = getComputedStyle(elementRef.current);
    const routeColor = colors.getPropertyValue("--map-route-color").trim();
    const walkingColor = colors.getPropertyValue("--map-walking-color").trim();
    const haloColor = colors.getPropertyValue("--map-route-halo").trim();
    blocks.forEach((block) => {
      if (block.route_geometry.length < 2) return;
      const walk = journeyLeg(block).walking;
      engine.polyline(block.route_geometry, { color: haloColor, weight: 9, opacity: 0.9 }).addTo(layer);
      engine.polyline(block.route_geometry, { color: walk ? walkingColor : routeColor, weight: walk ? 4 : 5, dashArray: walk ? "5 8" : undefined, lineCap: "round" }).addTo(layer);
      allPoints.push(...block.route_geometry);
    });
    journeyStops.forEach((stop) => {
      const template = templatesRef.current?.querySelector(stop.isOrigin ? ".journey-origin" : stop.isDestination ? ".journey-destination" : ".journey-intermediate");
      if (!template) return;
      const html = template.cloneNode(true) as HTMLElement;
      const number = html.querySelector(".journey-stop-number");
      if (number) number.textContent = stop.orders.join(", ");
      const position = stop.isOrigin && stop.isDestination ? "Start and finish" : stop.isOrigin ? "Start" : stop.isDestination ? "Finish" : "Stop";
      const title = `${stop.orders.join(", ")} · ${stop.name} (${position.toLowerCase()})`;
      const label = document.createElement("span");
      label.textContent = title;
      engine.marker(stop.coordinates, {
        icon: engine.divIcon({ html, className: "transit-map-marker", iconSize: [52, 44], iconAnchor: [26, 22], tooltipAnchor: [0, -18] }),
        title, alt: title, keyboard: true, zIndexOffset: stop.isOrigin || stop.isDestination ? 2200 : 2000,
      }).bindTooltip(label, { direction: "top", className: "transit-map-label" }).addTo(layer);
    });
    if (allPoints.length) {
      map.fitBounds(allPoints, { paddingTopLeft: [35, 65], paddingBottomRight: [35, window.matchMedia("(max-width: 759px)").matches ? map.getSize().y * 0.5 : 35], maxZoom: 15, animate: false });
    }
    return () => { layer.clearLayers(); layer.remove(); };
  }, [ready, blocks, journeyStops, resolvedTheme]);

  const locate = () => {
    if (!navigator.geolocation) { setLocationError("Location isn’t available in this browser."); return; }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      mapRef.current?.setView([coords.latitude, coords.longitude], 16);
      setLocating(false);
    }, () => { setLocating(false); setLocationError("We couldn’t access your location. You can still search for a stop."); }, { timeout: 10000 });
  };

  return (
    <div className="transit-map relative isolate h-full min-h-0 w-full bg-map-land" role="region" aria-label="Interactive map of Abuja">
      <div ref={templatesRef} hidden aria-hidden="true">
        <BusStopIcon />
        <span className="place-map-pin"><MapPin size={21} strokeWidth={1.7} /></span>
        <span className="journey-stop-marker journey-origin"><MapPin size={15} /><span className="journey-stop-number" /></span>
        <span className="journey-stop-marker journey-intermediate"><BusFront size={15} /><span className="journey-stop-number" /></span>
        <span className="journey-stop-marker journey-destination"><Flag size={15} /><span className="journey-stop-number" /></span>
      </div>
      <div ref={elementRef} className="absolute inset-0 z-0 h-full w-full" />
      {!ready && <div className="absolute inset-0 z-10 grid grid-rows-[60%_40%] place-items-center bg-map-land px-8 text-center tablet:grid-rows-1">
        {error ? <div><p className="max-w-xs text-sm leading-relaxed text-secondary-text" role="alert">{error}</p><button className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary" onClick={() => { setError(""); setRevision((value) => value + 1); }}><RotateCcw size={16} aria-hidden="true" />Try again</button></div> : <p className="flex items-center gap-2 text-sm text-secondary-text" role="status"><LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Opening the map…</p>}
      </div>}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 tablet:top-5 tablet:right-5">
        <div className="overflow-hidden rounded-xl border border-divider bg-surface shadow-sm">
          <button className="grid size-11 place-items-center hover:bg-page" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn()}><Plus size={19} aria-hidden="true" /></button>
          <button className="grid size-11 place-items-center border-t border-divider hover:bg-page" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut()}><Minus size={19} aria-hidden="true" /></button>
        </div>
        <button className="grid size-11 place-items-center rounded-xl border border-divider bg-surface text-primary shadow-sm hover:bg-page disabled:opacity-60" aria-label="Show my location" disabled={locating || !ready} onClick={locate}>{locating ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <LocateFixed size={20} aria-hidden="true" />}</button>
      </div>
      {ready && lastStop > 0 && <p className="pointer-events-none absolute bottom-[calc(var(--mobile-panel-height,0px)_+_16px)] left-4 z-10 max-w-[calc(100%_-_88px)] rounded-lg border border-divider bg-surface/95 px-3 py-2 text-xs text-secondary-text shadow-sm tablet:bottom-5 tablet:left-5"><span className="font-semibold text-primary">{lastStop > 1 ? `Stops 1–${lastStop}` : "Journey stop 1"}</span><span className="ml-2">Follow the numbers</span></p>}
      {(locationError || tileError) && <p role="alert" className="absolute top-[145px] right-4 left-4 z-20 rounded-xl border border-divider bg-surface p-3 text-xs leading-relaxed text-secondary-text tablet:top-4 tablet:right-[72px] tablet:left-auto tablet:max-w-xs">{locationError || "Map tiles couldn’t load. Stops and routes are still available."}</p>}
    </div>
  );
};

export default MapView;
