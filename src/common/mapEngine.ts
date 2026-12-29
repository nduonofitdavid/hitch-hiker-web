import type { Coordinates } from "../interfaces/transit";

type Point = { x: number; y: number };
type Layer = {
  addTo: (target: LeafletMap | Layer) => Layer;
  on: (event: string, callback: () => void) => Layer;
  clearLayers: () => void;
  remove: () => void;
  bindTooltip: (content: HTMLElement, options?: Record<string, unknown>) => Layer;
};

export interface LeafletMap {
  attributionControl: { setPrefix: (prefix: string | false) => void };
  getContainer: () => HTMLElement;
  setView: (coordinates: Coordinates, zoom: number, options?: Record<string, unknown>) => LeafletMap;
  getZoom: () => number;
  getSize: () => Point;
  getBounds: () => { contains: (coordinates: Coordinates) => boolean };
  latLngToContainerPoint: (coordinates: Coordinates) => Point;
  fitBounds: (coordinates: Coordinates[], options?: Record<string, unknown>) => void;
  panBy: (offset: [number, number], options?: Record<string, unknown>) => void;
  invalidateSize: (options?: Record<string, unknown>) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  on: (events: string, callback: () => void) => void;
  off: (events: string, callback: () => void) => void;
  remove: () => void;
}

export interface MapEngine {
  map: (element: HTMLElement, options: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, options: Record<string, unknown>) => Layer;
  layerGroup: () => Layer;
  marker: (coordinates: Coordinates, options: Record<string, unknown>) => Layer;
  divIcon: (options: Record<string, unknown>) => unknown;
  polyline: (coordinates: Coordinates[], options: Record<string, unknown>) => Layer;
}

let enginePromise: Promise<MapEngine> | null = null;

// Pin the browser build; the map and its styles are requested only inside the app.
export const loadMapEngine = () => {
  if (enginePromise) return enginePromise;
  enginePromise = new Promise<MapEngine>((resolve, reject) => {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    style.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
    style.crossOrigin = "anonymous";
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
    script.crossOrigin = "anonymous";
    script.async = true;
    let didFail = false;
    const failed = () => {
      if (didFail) return;
      didFail = true;
      window.clearTimeout(timeout);
      style.remove();
      script.remove();
      enginePromise = null;
      reject(new Error("The map couldn’t load. Check your connection and try again."));
    };
    const timeout = window.setTimeout(failed, 15000);
    const loaded = Promise.all([
      new Promise<void>((done) => { style.onload = () => done(); style.onerror = failed; }),
      new Promise<void>((done) => { script.onload = () => done(); script.onerror = failed; }),
    ]);
    void loaded.then(() => {
      window.clearTimeout(timeout);
      const engine = (window as Window & { L?: MapEngine }).L;
      if (engine) resolve(engine);
      else failed();
    });
    document.head.append(style, script);
  });
  return enginePromise;
};
