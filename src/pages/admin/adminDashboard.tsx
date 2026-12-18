import { useEffect, useState } from "react";
import { ArrowRight, BusFront, ClipboardCheck, Flag, RefreshCw, ScrollText, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { api, apiErrorMessage, authorization } from "../../common/api";

type Queue = { count: number; more: boolean };
type RecentAction = { id: string; message: string; performed_at: string };
type Overview = { contributors: Queue | null; submissions: Queue | null; reports: Queue | null; records: RecentAction[] | null; error: string };
const initial: Overview = { contributors: null, submissions: null, reports: null, records: null, error: "" };

const AdminDashboard = () => {
  const [overview, setOverview] = useState<Overview>(initial);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const read = async <T,>(path: string, params: Record<string, number | boolean>) => {
      const { data } = await api.get<T[]>(path, { params, headers: authorization(), signal: controller.signal });
      if (!Array.isArray(data)) throw new Error("We couldn’t read the overview. Please try again.");
      return data;
    };
    const load = async () => {
      setLoading(true);
      const results = await Promise.allSettled([
        read<{ id: string }>("/admin/contributors", { is_enabled: false, limit: 21 }),
        read<{ id: string }>("/admin/contributions", { contribution_status: 1, limit: 21 }),
        read<{ id: string }>("/admin/flags/stop", { flag_status: 0, limit: 21 }),
        read<{ id: string }>("/admin/flags/route", { flag_status: 0, limit: 21 }),
        read<{ id: string }>("/admin/flags/place", { flag_status: 0, limit: 21 }),
        read<RecentAction>("/admin/records", { limit: 5 }),
      ]);
      if (controller.signal.aborted) return;
      const count = (result: PromiseSettledResult<{ id: string }[]>): Queue | null => result.status === "fulfilled" ? { count: Math.min(result.value.length, 20), more: result.value.length > 20 } : null;
      const reportResults = results.slice(2, 5);
      const reports = reportResults.every((result) => result.status === "fulfilled") ? { count: reportResults.reduce((sum, result) => sum + (result.status === "fulfilled" ? Math.min(result.value.length, 20) : 0), 0), more: reportResults.some((result) => result.status === "fulfilled" && result.value.length > 20) } : null;
      const failure = results.find((result) => result.status === "rejected");
      setOverview({ contributors: count(results[0]), submissions: count(results[1]), reports, records: results[5].status === "fulfilled" ? results[5].value : null, error: failure?.status === "rejected" ? apiErrorMessage(failure.reason) : "" });
      setLoading(false);
    };
    void load();
    return () => controller.abort();
  }, [revision]);

  const queues = [
    { title: "Inactive contributors", description: "Profiles awaiting activation or with disabled access", icon: UsersRound, value: overview.contributors, path: "/admin/reviews?tab=contributors", tone: "bg-accent-teal-soft text-accent-teal" },
    { title: "Pending submissions", description: "New entries, edits and removal requests", icon: ClipboardCheck, value: overview.submissions, path: "/admin/reviews?tab=contributions", tone: "bg-selected-item text-primary" },
    { title: "Open reports", description: "Issues reported across the catalogue", icon: Flag, value: overview.reports, path: "/admin/reviews?tab=reports", tone: "bg-accent-warm-soft text-accent-warm" },
  ];

  return <section aria-labelledby="admin-overview-title" aria-busy={loading}>
    <div className="flex flex-wrap items-start justify-between gap-4"><div><span className="eyebrow text-[10px]">City operations</span><h1 id="admin-overview-title" className="mt-2 text-3xl font-semibold tracking-[-0.045em]">Overview</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-secondary-text">Review community updates and keep the city’s transit information accurate.</p></div><button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-divider bg-surface px-4 text-xs font-medium text-secondary-text hover:text-primary disabled:opacity-50" disabled={loading} onClick={() => setRevision((value) => value + 1)}><RefreshCw size={15} className={loading ? "animate-spin motion-reduce:animate-none" : ""} aria-hidden="true" />Refresh</button></div>
    {overview.error && <p role="alert" className="mt-6 rounded-xl border border-error-border bg-error-bg p-4 text-xs leading-relaxed text-error-text">Some overview information couldn’t load. {overview.error}</p>}
    <div className="mt-7 grid gap-4 desktop:grid-cols-3">{queues.map(({ title, description, icon: Icon, value, path, tone }) => <Link key={title} to={path} className="group rounded-2xl border border-divider bg-surface p-5 transition-colors hover:border-primary/40"><span className={`grid size-10 place-items-center rounded-xl ${tone}`}><Icon size={20} strokeWidth={1.6} aria-hidden="true" /></span><p className="mt-5 text-3xl font-semibold tracking-[-0.04em] tabular-nums">{loading ? "—" : value ? `${value.count}${value.more ? "+" : ""}` : "Unavailable"}</p><h2 className="mt-1.5 text-sm font-semibold">{title}</h2><p className="mt-2 text-xs leading-relaxed text-secondary-text">{description}</p><span className="mt-5 flex items-center justify-between border-t border-divider pt-4 text-xs font-semibold text-primary">Open queue<ArrowRight size={15} className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden="true" /></span></Link>)}</div>
    <p className="mt-3 text-[10px] leading-relaxed text-secondary-text">A + indicates more records are available in that review queue.</p>
    <div className="mt-7 grid gap-5 desktop:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="min-w-0 rounded-2xl border border-divider bg-surface" aria-labelledby="recent-actions-title"><div className="flex items-center justify-between gap-3 border-b border-divider p-5"><h2 id="recent-actions-title" className="text-sm font-semibold">Recent activity</h2><Link to="/admin/activity" className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-primary">View log<ArrowRight size={14} aria-hidden="true" /></Link></div><div className="divide-y divide-divider">{loading ? <p role="status" className="p-5 text-xs text-secondary-text">Loading recent actions…</p> : overview.records?.length ? overview.records.map((record) => <div key={record.id} className="flex gap-3 p-5"><ScrollText size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" /><div className="min-w-0"><p className="break-words text-xs leading-relaxed">{record.message}</p><time dateTime={record.performed_at} className="mt-2 block text-[10px] text-secondary-text">{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(record.performed_at))}</time></div></div>) : <p className="p-5 text-xs text-secondary-text">{overview.records ? "Administrative actions will appear here." : "Recent activity couldn’t load. Try refreshing."}</p>}</div></section>
      <section className="rounded-2xl border border-divider bg-surface p-5" aria-labelledby="maintain-catalogue-title"><span className="grid size-10 place-items-center rounded-xl bg-selected-item text-primary"><BusFront size={20} strokeWidth={1.6} aria-hidden="true" /></span><h2 id="maintain-catalogue-title" className="mt-5 text-lg font-semibold tracking-[-0.025em]">Keep the map useful.</h2><p className="mt-3 text-xs leading-relaxed text-secondary-text">Maintain boarding points, route connections, fares and places. Changes you publish become available to travellers.</p><div className="mt-5 flex flex-col gap-2">{[{ label: "Stops and routes", tab: "stops" }, { label: "Places around the city", tab: "places" }, { label: "Cities and transport types", tab: "lookups" }].map(({ label, tab }) => <Link key={tab} to={`/admin/catalogue?tab=${tab}`} className="flex min-h-11 items-center justify-between rounded-lg border border-divider px-3 text-xs font-medium text-primary hover:bg-page">{label}<ArrowRight size={14} aria-hidden="true" /></Link>)}</div></section>
    </div>
  </section>;
};

export default AdminDashboard;
