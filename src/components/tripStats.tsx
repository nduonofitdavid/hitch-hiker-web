import { useEffect, useState } from "react";
import { Banknote, CheckCheck, Clock3, Route, RotateCcw } from "lucide-react";
import { apiErrorMessage, getUserStats } from "../common/transit";
import { formatDistance, formatDuration, formatFare } from "../common/format";
import type { UserStats } from "../interfaces/transit";

export const TravelTotals = ({ stats }: { stats: UserStats }) => {
  const items = [
    { label: "Trips completed", value: stats.no_of_trips.toLocaleString("en-NG"), icon: CheckCheck, tone: "bg-accent-teal-soft text-accent-teal" },
    { label: "Total spent", value: formatFare(stats.total_spent), icon: Banknote, tone: "bg-selected-item text-primary" },
    { label: "Distance travelled", value: formatDistance(stats.distance_covered), icon: Route, tone: "bg-selected-item text-primary" },
    { label: "Time travelling", value: formatDuration(stats.total_time), icon: Clock3, tone: "bg-selected-item text-primary" },
  ];

  return <>
    <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-5">
      {items.map(({ label, value, icon: Icon, tone }) => <div key={label} className="min-w-0">
        <dt className="flex items-center gap-2 text-[11px] leading-relaxed text-secondary-text"><span className={`grid size-6 shrink-0 place-items-center rounded-lg ${tone}`}><Icon size={14} strokeWidth={1.8} aria-hidden="true" /></span>{label}</dt>
        <dd className="mt-1.5 break-words text-lg leading-snug font-semibold tracking-[-0.035em] tabular-nums">{value}</dd>
      </div>)}
    </dl>
    <p className="mt-4 text-[10px] leading-relaxed text-secondary-text">{stats.no_of_trips ? `${formatDuration(stats.average_time)} per trip on average.` : "Mark a journey as completed to start your totals."}</p>
  </>;
};

const TripStats = ({ refreshKey = 0 }: { refreshKey?: number }) => {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setError("");
      try {
        const result = await getUserStats(controller.signal);
        if (!controller.signal.aborted) setStats(result);
      } catch (error) {
        if (!controller.signal.aborted) setError(apiErrorMessage(error));
      }
    };
    void load();
    return () => controller.abort();
  }, [revision, refreshKey]);

  return <section className="border-b border-divider bg-page/60 px-5 py-5 tablet:px-6" aria-labelledby="travel-totals-title">
    <div className="flex items-center justify-between gap-3"><h2 id="travel-totals-title" className="text-xs font-semibold">Your travel so far</h2><span className="text-[10px] text-secondary-text">All time · completed trips</span></div>
    {error ? <div className="mt-3 text-xs leading-relaxed text-secondary-text"><p role="alert">{error}</p><button className="mt-1 inline-flex min-h-10 items-center gap-2 font-semibold text-primary" onClick={() => setRevision((value) => value + 1)}><RotateCcw size={13} aria-hidden="true" />Retry stats</button></div> : stats ? <TravelTotals stats={stats} /> : <div className="mt-4 grid grid-cols-2 gap-5" role="status" aria-label="Loading your travel totals">{[0, 1, 2, 3].map((item) => <div key={item} className="space-y-2 motion-safe:animate-pulse"><span className="block h-2.5 w-20 rounded bg-divider/60" /><span className="block h-5 w-16 rounded bg-divider/60" /></div>)}</div>}
  </section>;
};

export default TripStats;
