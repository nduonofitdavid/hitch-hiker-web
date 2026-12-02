import { Fragment, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, RotateCcw, Route } from "lucide-react";
import { useSearchParams } from "react-router";
import { apiErrorMessage } from "../../common/api";
import { listAdminRecords, listAdminTrips } from "../../common/adminActivity";
import { formatDistance, formatDuration, formatFare, tripLabel } from "../../common/format";
import RequestState from "../../components/requestState";
import type { AdminAction, AdminRecord, AdminTrip, AdminTripFilters, AuditFilters } from "../../interfaces/adminActivity";

const PAGE_SIZE = 20;
const UUID_PATTERN = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}";
const actionNames: Record<AdminAction, string> = { 0: "Created", 1: "Deleted", 2: "Edited", 3: "Disabled" };
const actionClasses: Record<AdminAction, string> = { 0: "bg-success-bg text-success-text", 1: "bg-error-bg text-error-text", 2: "bg-selected-item text-primary", 3: "bg-page text-secondary-text" };
const inputClass = "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-divider bg-page px-3 text-sm text-main-text";

const displayDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(date);
};

const Reference = ({ label, value }: { label: string; value: string }) => <p className="mt-1.5 break-all text-[11px] leading-5 text-secondary-text"><span className="mr-1 font-medium">{label}</span><span className="font-mono">{value}</span></p>;

const TripStatus = ({ completed }: { completed: boolean }) => <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${completed ? "bg-success-bg text-success-text" : "bg-selected-item text-primary"}`}>{completed ? "Completed" : "Planned"}</span>;

const TripDetails = ({ trip }: { trip: AdminTrip }) => (
  <section className="rounded-xl border border-divider bg-page p-4 tablet:p-5" aria-label="Read-only trip details">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-semibold">Journey details</h3><span className="text-[11px] text-secondary-text">Read only</span></div>
    <Reference label="Trip" value={trip.id} />
    <Reference label="User" value={trip.user_id} />
    <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 text-xs min-[1100px]:grid-cols-4">
      <div><dt className="text-secondary-text">Fare</dt><dd className="mt-1.5 font-semibold">{formatFare(trip.price)}</dd></div>
      <div><dt className="text-secondary-text">Duration</dt><dd className="mt-1.5 font-semibold">{formatDuration(trip.time)}</dd></div>
      <div><dt className="text-secondary-text">Distance{trip.distance_estimated ? " (estimated)" : ""}</dt><dd className="mt-1.5 font-semibold">{formatDistance(trip.distance)}</dd></div>
      <div><dt className="text-secondary-text">Completed</dt><dd className="mt-1.5 font-medium">{trip.completed_at ? displayDate(trip.completed_at) : "Not completed"}</dd></div>
    </dl>
    {trip.itinerary.length ? <ol className="mt-5 space-y-3 border-t border-divider pt-5">{[...trip.itinerary].sort((left, right) => left.route_position - right.route_position).map((block, index) => <li key={`${block.route_position}-${index}`} className="flex gap-3">
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-divider bg-surface text-[10px] font-medium text-secondary-text">{index + 1}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold leading-5">{block.start_node?.name || "Starting point"}<ArrowRight size={12} className="mx-2 inline text-input-outline" aria-label="to" />{block.stop_node?.name || "Destination"}</p>
        <p className="mt-1 text-[11px] leading-5 text-secondary-text">{block.route?.transport_modes?.join(", ") || (block.geometry_source === "walking" ? "Walk" : "Journey segment")}{block.route ? ` · ${formatDuration(block.route.time)} · ${formatFare(block.route.price)}` : ""}{block.distance != null ? ` · ${formatDistance(block.distance)}` : ""}</p>
        {block.route_id && <Reference label="Route" value={block.route_id} />}
      </div>
    </li>)}</ol> : <p className="mt-5 border-t border-divider pt-4 text-xs leading-6 text-secondary-text">No saved itinerary is available for this trip.</p>}
  </section>
);

const AdminActivity = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "trips" ? "trips" : "records";
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [trips, setTrips] = useState<AdminTrip[]>([]);
  const [auditFilters, setAuditFilters] = useState<AuditFilters>({});
  const [tripFilters, setTripFilters] = useState<AdminTripFilters>({});
  const [pagination, setPagination] = useState({ tab, page: 0 });
  const page = pagination.tab === tab ? pagination.page : 0;
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [expandedTrip, setExpandedTrip] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const options = { offset: page * PAGE_SIZE, limit: PAGE_SIZE + 1 };
        const result = tab === "records" ? await listAdminRecords({ ...options, ...auditFilters }, controller.signal) : await listAdminTrips({ ...options, ...tripFilters }, controller.signal);
        if (controller.signal.aborted) return;
        if (page > 0 && !result.length) { setPagination({ tab, page: page - 1 }); return; }
        if (tab === "records") setRecords(result.slice(0, PAGE_SIZE) as AdminRecord[]);
        else setTrips(result.slice(0, PAGE_SIZE) as AdminTrip[]);
        setHasNext(result.length > PAGE_SIZE);
      } catch (error) {
        if (!controller.signal.aborted) setError(apiErrorMessage(error));
      } finally { if (!controller.signal.aborted) setLoading(false); }
    };
    void load();
    return () => controller.abort();
  }, [tab, page, auditFilters, tripFilters, revision]);

  const changeTab = (next: "records" | "trips") => {
    if (next === tab) return;
    setPagination({ tab: next, page: 0 });
    setExpandedTrip(null);
    setLoading(true);
    setSearchParams((current) => { const params = new URLSearchParams(current); params.set("tab", next); return params; });
  };

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (tab === "records") {
      const action = String(data.get("action") ?? "");
      setAuditFilters({ action: action === "" ? undefined : Number(action) as AdminAction, performedBy: String(data.get("performedBy") ?? "").trim() || undefined });
    } else setTripFilters({ tripId: String(data.get("tripId") ?? "").trim() || undefined, userId: String(data.get("userId") ?? "").trim() || undefined });
    setPagination({ tab, page: 0 });
    setExpandedTrip(null);
  };

  const clearFilters = () => {
    if (tab === "records") setAuditFilters({});
    else setTripFilters({});
    setPagination({ tab, page: 0 });
    setExpandedTrip(null);
  };

  const toggleTrip = (id: string) => setExpandedTrip((current) => current === id ? null : id);
  const empty = tab === "records" ? !records.length : !trips.length;

  return (
    <section className="w-full" aria-labelledby="admin-activity-title">
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div><span className="eyebrow">Administration</span><h1 id="admin-activity-title" className="mt-3 text-[30px] font-semibold tracking-[-0.045em] tablet:text-4xl">Activity</h1><p className="mt-3 max-w-xl text-sm leading-6 text-secondary-text">Review administrative decisions and inspect saved journeys.</p></div>
        <button type="button" onClick={() => setRevision((value) => value + 1)} disabled={loading} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-divider bg-surface px-4 text-xs font-medium text-secondary-text hover:text-primary disabled:opacity-50"><RotateCcw size={15} aria-hidden="true" />Refresh</button>
      </header>
      <div className="mt-7 flex gap-1 border-b border-divider" role="group" aria-label="Activity view">
        <button type="button" aria-pressed={tab === "records"} onClick={() => changeTab("records")} className={`inline-flex min-h-12 items-center gap-2 border-b-2 px-4 text-sm font-medium ${tab === "records" ? "border-primary text-primary" : "border-transparent text-secondary-text hover:text-main-text"}`}><ClipboardList size={17} aria-hidden="true" />Audit log</button>
        <button type="button" aria-pressed={tab === "trips"} onClick={() => changeTab("trips")} className={`inline-flex min-h-12 items-center gap-2 border-b-2 px-4 text-sm font-medium ${tab === "trips" ? "border-primary text-primary" : "border-transparent text-secondary-text hover:text-main-text"}`}><Route size={17} aria-hidden="true" />Trips</button>
      </div>
      <form key={`${tab}-${JSON.stringify(tab === "records" ? auditFilters : tripFilters)}`} onSubmit={applyFilters} className="mt-5 grid items-end gap-4 rounded-xl border border-divider bg-surface p-4 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] tablet:p-5">
        {tab === "records" ? <>
          <label className="min-w-0 text-xs font-medium text-secondary-text">Action<select name="action" defaultValue={auditFilters.action ?? ""} className={inputClass}><option value="">All actions</option>{Object.entries(actionNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="min-w-0 text-xs font-medium text-secondary-text">Administrator ID<input name="performedBy" defaultValue={auditFilters.performedBy ?? ""} pattern={UUID_PATTERN} title="Enter a full administrator UUID." placeholder="Administrator UUID" className={inputClass} autoComplete="off" /></label>
        </> : <>
          <label className="min-w-0 text-xs font-medium text-secondary-text">Trip ID<input name="tripId" defaultValue={tripFilters.tripId ?? ""} pattern={UUID_PATTERN} title="Enter a full trip UUID." placeholder="Trip UUID" className={inputClass} autoComplete="off" /></label>
          <label className="min-w-0 text-xs font-medium text-secondary-text">User ID<input name="userId" defaultValue={tripFilters.userId ?? ""} pattern={UUID_PATTERN} title="Enter a full user UUID." placeholder="User UUID" className={inputClass} autoComplete="off" /></label>
        </>}
        <div className="flex gap-2"><button type="submit" disabled={loading} className="min-h-11 flex-1 rounded-lg bg-action px-5 text-xs font-semibold text-white hover:bg-action-hover disabled:opacity-50">Apply filters</button><button type="button" onClick={clearFilters} disabled={loading} className="min-h-11 rounded-lg px-3 text-xs font-medium text-secondary-text hover:bg-page disabled:opacity-50">Clear</button></div>
      </form>
      <div className="mt-5 overflow-hidden rounded-xl border border-divider bg-surface" aria-busy={loading}>
        <div className="border-b border-divider px-5 py-4"><h2 className="text-sm font-semibold">{tab === "records" ? "Administrative records" : "Saved trips"}</h2><p className="mt-1 text-xs leading-5 text-secondary-text">{tab === "records" ? "Actions are shown with their original message and administrator reference." : "Inspect planned and completed journeys. Trip details are read only."}</p></div>
        <RequestState loading={loading} error={error} empty={!loading && !error && empty} title={tab === "records" ? "No matching records" : "No matching trips"} description="Try clearing the filters or check back after new activity." onRetry={() => setRevision((value) => value + 1)} />
        {!loading && !error && !empty && (tab === "records" ? <>
          <div className="hidden overflow-x-auto tablet:block"><table className="w-full border-collapse text-left text-xs"><thead className="bg-page text-[11px] text-secondary-text"><tr><th scope="col" className="px-5 py-3 font-medium">Activity</th><th scope="col" className="px-5 py-3 font-medium">Administrator</th><th scope="col" className="px-5 py-3 font-medium">Date</th></tr></thead><tbody className="divide-y divide-divider">{records.map((record) => <tr key={record.id}><td className="min-w-[260px] max-w-[560px] px-5 py-5 align-top"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${actionClasses[record.action]}`}>{actionNames[record.action]}</span><p className="mt-2.5 break-words text-xs leading-6">{record.message}</p><Reference label="Record" value={record.id} /></td><td className="min-w-[190px] max-w-[250px] px-5 py-5 align-top"><span className="break-all font-mono text-[11px] leading-6 text-secondary-text">{record.performed_by}</span></td><td className="min-w-[180px] px-5 py-5 align-top text-[11px] leading-6 text-secondary-text"><time dateTime={record.performed_at}>{displayDate(record.performed_at)}</time></td></tr>)}</tbody></table></div>
          <ul className="divide-y divide-divider tablet:hidden">{records.map((record) => <li key={record.id} className="px-5 py-5"><div className="flex flex-wrap items-center justify-between gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${actionClasses[record.action]}`}>{actionNames[record.action]}</span><time className="text-[10px] text-secondary-text" dateTime={record.performed_at}>{displayDate(record.performed_at)}</time></div><p className="mt-3 break-words text-sm leading-6">{record.message}</p><Reference label="Administrator" value={record.performed_by} /><Reference label="Record" value={record.id} /></li>)}</ul>
        </> : <>
          <div className="hidden overflow-x-auto tablet:block"><table className="w-full border-collapse text-left text-xs"><thead className="bg-page text-[11px] text-secondary-text"><tr><th scope="col" className="px-5 py-3 font-medium">Journey</th><th scope="col" className="px-5 py-3 font-medium">User</th><th scope="col" className="px-5 py-3 font-medium">Status</th><th scope="col" className="px-5 py-3 font-medium">Created</th><th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Details</span></th></tr></thead><tbody className="divide-y divide-divider">{trips.map((trip) => {
            const labels = tripLabel(trip);
            return <Fragment key={trip.id}><tr><td className="min-w-[260px] px-5 py-5 align-top"><p className="text-xs font-semibold leading-6">{labels.from}<ArrowRight size={12} className="mx-2 inline text-input-outline" aria-label="to" />{labels.to}</p><p className="mt-1 text-[11px] leading-6 text-secondary-text">{formatFare(trip.price)} · {formatDuration(trip.time)} · {trip.distance_estimated ? "Est. " : ""}{formatDistance(trip.distance)}</p></td><td className="max-w-[220px] min-w-[170px] px-5 py-5 align-top"><span className="break-all font-mono text-[10px] leading-6 text-secondary-text">{trip.user_id}</span></td><td className="px-5 py-5 align-top"><TripStatus completed={trip.trip_status === 1} /></td><td className="min-w-[175px] px-5 py-5 align-top text-[11px] leading-6 text-secondary-text"><time dateTime={trip.carried_out_at}>{displayDate(trip.carried_out_at)}</time></td><td className="px-4 py-4 align-top"><button type="button" onClick={() => toggleTrip(trip.id)} aria-expanded={expandedTrip === trip.id} aria-controls={`trip-details-table-${trip.id}`} aria-label={`${expandedTrip === trip.id ? "Hide" : "View"} details for trip ${trip.id}`} className="grid size-10 place-items-center rounded-lg text-primary hover:bg-page"><ChevronDown size={17} className={expandedTrip === trip.id ? "rotate-180" : ""} aria-hidden="true" /></button></td></tr>{expandedTrip === trip.id && <tr id={`trip-details-table-${trip.id}`}><td colSpan={5} className="px-5 pb-5"><TripDetails trip={trip} /></td></tr>}</Fragment>;
          })}</tbody></table></div>
          <ul className="divide-y divide-divider tablet:hidden">{trips.map((trip) => {
            const labels = tripLabel(trip);
            return <li key={trip.id} className="px-5 py-5"><div className="flex items-center justify-between gap-3"><TripStatus completed={trip.trip_status === 1} /><time className="text-[10px] text-secondary-text" dateTime={trip.carried_out_at}>{displayDate(trip.carried_out_at)}</time></div><h3 className="mt-3 text-sm font-semibold leading-6">{labels.from}<ArrowRight size={12} className="mx-2 inline text-input-outline" aria-label="to" />{labels.to}</h3><p className="mt-2 text-[11px] leading-6 text-secondary-text">{formatFare(trip.price)} · {formatDuration(trip.time)} · {trip.distance_estimated ? "Est. " : ""}{formatDistance(trip.distance)}</p><Reference label="User" value={trip.user_id} /><button type="button" onClick={() => toggleTrip(trip.id)} aria-expanded={expandedTrip === trip.id} aria-controls={`trip-details-mobile-${trip.id}`} className="mt-3 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-primary">{expandedTrip === trip.id ? "Hide details" : "View details"}<ChevronDown size={15} className={expandedTrip === trip.id ? "rotate-180" : ""} aria-hidden="true" /></button>{expandedTrip === trip.id && <div id={`trip-details-mobile-${trip.id}`} className="mt-2"><TripDetails trip={trip} /></div>}</li>;
          })}</ul>
        </>)}
        <nav className="flex flex-wrap items-center justify-between gap-2 border-t border-divider px-4 py-3 text-xs" aria-label="Activity pages">
          <button type="button" disabled={loading || page === 0} onClick={() => { setPagination({ tab, page: page - 1 }); setExpandedTrip(null); }} className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-medium text-primary hover:bg-page disabled:opacity-35"><ChevronLeft size={17} aria-hidden="true" />Previous</button>
          <span className="tabular-nums text-secondary-text" aria-live="polite">Page {page + 1}</span>
          <button type="button" disabled={loading || Boolean(error) || !hasNext} onClick={() => { setPagination({ tab, page: page + 1 }); setExpandedTrip(null); }} className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-medium text-primary hover:bg-page disabled:opacity-35">Next<ChevronRight size={17} aria-hidden="true" /></button>
        </nav>
      </div>
    </section>
  );
};

export default AdminActivity;
