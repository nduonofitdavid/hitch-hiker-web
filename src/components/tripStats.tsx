import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, Clock3, RotateCcw, Wallet } from "lucide-react";
import IconTile, { type TileTone } from "./iconTile";
import Padi from "../brand/padi";
import { Distance } from "./travelIcons";
import { apiErrorMessage, getUserStats } from "../common/transit";
import { formatDistance, formatDuration, formatFare } from "../common/format";
import type { UserStats } from "../interfaces/transit";

const grid = "grid grid-cols-2 gap-x-2 gap-y-3.5";

const TravelTotals = ({ stats }: { stats: UserStats }) => {
  const items: { label: string; value: string; icon: LucideIcon; tone: TileTone }[] = [
    { label: stats.no_of_trips === 1 ? "Trip" : "Trips", value: stats.no_of_trips.toLocaleString("en-NG"), icon: Check, tone: "green" },
    { label: "Spent", value: formatFare(stats.total_spent), icon: Wallet, tone: "amber" },
    { label: "Travelled", value: formatDistance(stats.distance_covered), icon: Distance, tone: "blue" },
    { label: "On the road", value: formatDuration(stats.total_time), icon: Clock3, tone: "purple" },
  ];

  return <dl className={grid}>
    {items.map(({ label, value, icon, tone }) => <div key={label} className="flex min-w-0 items-center gap-2.5">
      <IconTile icon={icon} tone={tone} size="medium" />
      <div className="flex min-w-0 flex-col-reverse">
        <dt className="text-xs leading-[15px] text-secondary-text">{label}</dt>
        <dd className="app-title text-[15px] break-words">{value}</dd>
      </div>
    </div>)}
  </dl>;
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

  return <section aria-labelledby="travel-totals-title">
    <div className="relative tablet:hidden">
      <h2 id="travel-totals-title" className="app-section-title pb-2.5">Your travel so far</h2>
      <span className="absolute right-3 -bottom-1.5"><Padi eyes="happy" tone="yellow" gear="suitcase" width={52} /></span>
    </div>
    <div className="max-tablet:rounded-[20px] max-tablet:bg-card max-tablet:p-3.5">
      {error ? <div className="text-[13px] leading-relaxed text-secondary-text"><p role="alert">{error}</p><button type="button" className="app-link mt-1 min-h-9" onClick={() => setRevision((value) => value + 1)}><RotateCcw size={13} aria-hidden="true" />Retry stats</button></div> : stats ? <TravelTotals stats={stats} /> : <div className={grid} role="status" aria-label="Loading your travel totals">{[0, 1, 2, 3].map((item) => <div key={item} className="h-[34px] rounded-xl bg-field motion-safe:animate-pulse" />)}</div>}
    </div>
  </section>;
};

export default TripStats;
