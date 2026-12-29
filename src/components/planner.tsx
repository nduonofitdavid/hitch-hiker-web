import { Fragment, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownUp, ArrowLeftRight, BusFront, CarFront, ChevronRight, Clock3, LoaderCircle, LocateFixed, Navigation2, TrainFront, Wallet } from "lucide-react";
import EndpointField from "./endpointField";
import IconTile, { type TileTone } from "./iconTile";
import Padi from "../brand/padi";
import PanelHeading from "./panelHeading";
import { Walk } from "./travelIcons";
import { apiErrorMessage, planTrip } from "../common/transit";
import { formatDuration, formatFare } from "../common/format";
import { countChanges, legChain, routeOptions, sortOptions } from "../common/routeOptions";
import type { LegKind, RouteOption, RouteResults, TravelMode } from "../common/routeOptions";
import type { Endpoint, Place, PlannedTrip, TransitStop } from "../interfaces/transit";

type PlannerProps = {
  stops: TransitStop[];
  places: Place[];
  origin: Endpoint | null;
  destination: Endpoint | null;
  onEndpointsChange: (origin: Endpoint | null, destination: Endpoint | null) => void;
  /** Kept by the page, so coming back from a journey still shows the other routes. */
  results: RouteResults | null;
  onResults: (results: RouteResults | null) => void;
  onChoose: (trip: PlannedTrip) => void;
  onClose: () => void;
};

const modes: { value: TravelMode; label: string; icon: LucideIcon; tone: TileTone }[] = [
  { value: "transit", label: "Transit", icon: BusFront, tone: "blue" },
  { value: "car", label: "Car", icon: CarFront, tone: "orange" },
];

const legs: Record<LegKind, { label: string; icon: LucideIcon; tone: TileTone }> = {
  walk: { label: "Walk", icon: Walk, tone: "green" },
  bus: { label: "Bus", icon: BusFront, tone: "blue" },
  train: { label: "Train", icon: TrainFront, tone: "blue" },
  car: { label: "Car", icon: CarFront, tone: "orange" },
  change: { label: "Change", icon: ArrowLeftRight, tone: "purple" },
};

const RouteRow = ({ option, onChoose }: { option: RouteOption; onChoose: () => void }) => {
  const { trip, tags, totals } = option;
  const changes = countChanges(trip.route_blocks);
  const [value, ...unit] = totals.time < 60 ? formatDuration(totals.time).split(" ") : [formatDuration(totals.time)];
  return (
    <li className="border-b border-divider last:border-b-0">
      <button type="button" className="flex w-full items-center gap-2.5 py-[11px] text-left focus-visible:-outline-offset-2" onClick={onChoose}>
        <span className="flex min-w-0 flex-1 flex-col gap-[7px]">
          <span className="flex flex-wrap items-center gap-1">
            {legChain(trip.route_blocks).map((kind, index) => (
              <Fragment key={index}>
                {index > 0 && <ChevronRight size={13} className="text-secondary-text" aria-hidden="true" />}
                <IconTile icon={legs[kind].icon} tone={legs[kind].tone} size="small" />
                <span className="sr-only">{legs[kind].label}</span>
              </Fragment>
            ))}
          </span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-secondary-text">
            {tags.map((tag) => <span key={tag} className={`inline-flex h-[22px] items-center rounded-full px-[9px] text-[11px] font-semibold text-white ${tag === "Lowest fare" ? "bg-accent-green" : "bg-accent-amber"}`}>{tag}</span>)}
            {changes > 0 && <span>{changes} {changes === 1 ? "change" : "changes"}</span>}
            <span>{formatFare(totals.price)}</span>
          </span>
        </span>
        <span className="shrink-0 text-xs text-secondary-text"><span className="app-title text-xl text-main-text">{value}</span>{unit.length > 0 && ` ${unit.join(" ")}`}</span>
      </button>
    </li>
  );
};

const card = "rounded-[20px] bg-card tablet:bg-field";
const pill = "app-pill bg-card tablet:bg-field";

const Planner = ({ stops, places, origin, destination, onEndpointsChange, results, onResults, onChoose, onClose }: PlannerProps) => {
  const [mode, setMode] = useState<TravelMode>("transit");
  const [sortBy, setSortBy] = useState<"price" | "time">("price");
  const [pending, setPending] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => () => requestRef.current?.abort(), []);

  const change = (from: Endpoint | null, to: Endpoint | null) => {
    onEndpointsChange(from, to);
    onResults(null);
    setError("");
  };

  const locate = () => {
    if (!navigator.geolocation) { setError("Location isn’t available in this browser."); return; }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      change({ kind: "location", name: "My location", latitude: coords.latitude, longitude: coords.longitude }, destination);
      setLocating(false);
    }, () => { setError("We couldn’t access your location. Choose a starting stop instead."); setLocating(false); }, { timeout: 10000 });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!origin || !destination || pending) return;
    if (origin.latitude === destination.latitude && origin.longitude === destination.longitude) { setError("Choose a different destination."); return; }
    const controller = new AbortController();
    requestRef.current = controller;
    setPending(true);
    setError("");
    const request = (kind: TravelMode, preference: 0 | 1) => planTrip(origin, destination, kind, preference, controller.signal);
    // The planner returns one trip at a time, so ask for each kind side by side.
    const [cheapest, fastest, car] = await Promise.allSettled([request("transit", 0), request("transit", 1), request("car", 0)]);
    if (controller.signal.aborted) return;
    const plans: Parameters<typeof routeOptions>[0] = [];
    if (cheapest.status === "fulfilled") plans.push({ trip: cheapest.value, mode: "transit", tag: "Lowest fare" });
    if (fastest.status === "fulfilled") plans.push({ trip: fastest.value, mode: "transit", tag: "Fastest" });
    if (car.status === "fulfilled") plans.push({ trip: car.value, mode: "car" });
    const errors: RouteResults["errors"] = {};
    if (cheapest.status === "rejected" && fastest.status === "rejected") errors.transit = apiErrorMessage(cheapest.reason);
    if (car.status === "rejected") errors.car = apiErrorMessage(car.reason);
    onResults({ options: routeOptions(plans), errors });
    setPending(false);
  };

  const shown = results ? sortOptions(results.options.filter((option) => option.mode === mode), sortBy) : [];
  const modeTime = (kind: TravelMode) => {
    const times = results?.options.filter((option) => option.mode === kind).map((option) => option.totals.time);
    return times?.length ? formatDuration(Math.min(...times)) : results ? "No route" : null;
  };
  const startsOffNetwork = mode === "transit" && [origin, destination].some((endpoint) => endpoint && endpoint.kind !== "stop");

  return <form onSubmit={submit} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-tab-bar scrollbar-none tablet:px-5 tablet:pt-4">
    <PanelHeading title="Plan your journey" backLabel="Back to map" onBack={onClose} />
    <fieldset disabled={pending} className="mt-2.5 min-w-0 disabled:opacity-70">
      <div className={`relative flex items-center gap-1 rounded-[18px] py-1 pr-1.5 pl-3.5 ${card}`}>
        <div className="min-w-0 flex-1">
          <EndpointField label="From" placeholder="Starting point" marker="start" value={origin} onChange={(value) => change(value, destination)} stops={stops} places={places} />
          <div className="ml-[30px] h-px bg-divider" />
          <EndpointField label="To" placeholder="Destination" marker="end" value={destination} onChange={(value) => change(origin, value)} stops={stops} places={places} />
        </div>
        <button type="button" className="app-icon-button" aria-label="Swap starting point and destination" onClick={() => change(destination, origin)}><ArrowDownUp size={18} aria-hidden="true" /></button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={`${pill} disabled:opacity-60`} disabled={locating} onClick={locate}>{locating ? <LoaderCircle size={16} className="animate-spin text-primary" aria-hidden="true" /> : <LocateFixed size={16} className="text-primary" aria-hidden="true" />}Use my location</button>
        <button type="button" className={pill} aria-label={`Sorted by ${sortBy === "price" ? "lowest fare" : "shortest time"}. Switch to ${sortBy === "price" ? "shortest time" : "lowest fare"}`} onClick={() => setSortBy(sortBy === "price" ? "time" : "price")}>{sortBy === "price" ? <Wallet size={16} className="text-accent-green" aria-hidden="true" /> : <Clock3 size={16} className="text-primary" aria-hidden="true" />}{sortBy === "price" ? "Lowest fare" : "Shortest time"}</button>
      </div>
      <div className="mt-3 flex gap-2" role="group" aria-label="Travel mode">
        {modes.map(({ value, label, icon: Icon, tone }) => (
          <button key={value} type="button" aria-pressed={mode === value} className={`flex flex-1 flex-col items-center gap-1.5 rounded-2xl bg-card py-2.5 text-xs font-semibold tablet:bg-field ${mode === value ? "ring-2 ring-action ring-inset" : ""}`} onClick={() => setMode(value)}>
            <IconTile icon={Icon} tone={tone} size="medium" />
            <span>{modeTime(value) ? <><span className="sr-only">{label}, </span>{modeTime(value)}</> : label}</span>
          </button>
        ))}
      </div>
    </fieldset>

    {error && <p role="alert" className="mt-4 rounded-2xl bg-error-bg p-3.5 text-[13px] leading-relaxed text-error-text">{error}</p>}
    {results ? <section className="mt-5" aria-labelledby="suggested-title">
      <h2 id="suggested-title" className="app-section-title">Suggested</h2>
      {shown.length ? <ul className={`mt-2 px-3.5 py-1 ${card}`}>{shown.map((option) => <RouteRow key={option.trip.trip_token} option={option} onChoose={() => onChoose(option.trip)} />)}</ul> : <p role="alert" className={`mt-2 p-3.5 text-[13px] leading-relaxed text-secondary-text ${card}`}>{results.errors[mode] ?? "No route was found for this trip."}</p>}
    </section> : <button type="submit" className="app-button mt-5" disabled={!origin || !destination || pending || locating}>{pending ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <Navigation2 size={17} aria-hidden="true" />}{pending ? "Finding routes…" : "Find routes"}</button>}

    <div className="mt-6 flex items-center gap-3.5">
      <Padi pose="map" tone="green" eyes="down" width={50} />
      <p className="text-xs leading-[17px] text-secondary-text">Fares and times are estimates. Ask at the stop before you board.{startsOffNetwork && " Transit runs between the nearest connected stops, so allow time to reach them."}</p>
    </div>
  </form>;
};

export default Planner;
