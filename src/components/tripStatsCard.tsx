type TripStatsCardProps = {
  tripsCompleted: number;
  totalSpent: string;
  distance: string;
  time: string;
  averageTime?: string;
  periodLabel?: string;
};

const TripStatsCard = ({
  tripsCompleted,
  totalSpent,
  distance,
  time,
  averageTime,
  periodLabel = "All time · completed trips",
}: TripStatsCardProps) => {
  const figures = [
    { label: "travelled", value: distance },
    { label: "on the move", value: time },
    ...(averageTime ? [{ label: "per trip, on average", value: averageTime }] : []),
  ];

  return (
    <section
      aria-label="Your travel so far"
      className="mx-3 mt-3 overflow-hidden rounded-3xl bg-linear-to-br from-selected-item to-cta-surface p-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium text-secondary-text">Your travel so far</h2>
        <span className="text-xs text-secondary-text">{periodLabel}</span>
      </div>

      {/* The headline number: what the journeys have cost */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-[30px] font-semibold leading-none tracking-[-0.05em] tabular-nums">
          {totalSpent}
        </p>
        <p className="text-[13px] text-secondary-text">
          {tripsCompleted === 0
            ? "No completed trips yet"
            : `across ${tripsCompleted} ${tripsCompleted === 1 ? "trip" : "trips"}`}
        </p>
      </div>

      {/* The Hitch Hiker route: start, line, destination */}
      <div aria-hidden="true" className="mt-4 flex items-center">
        <span className="size-2 shrink-0 rounded-full bg-primary" />
        <span className="h-px flex-1 bg-primary/30" />
        <span className="size-2.5 shrink-0 rounded-full border-2 border-primary" />
      </div>

      <dl
        className={`mt-4 grid divide-x divide-primary/15 ${
          figures.length === 3 ? "grid-cols-3" : "grid-cols-2"
        }`}
      >
        {figures.map((figure) => (
          <div key={figure.label} className="flex flex-col-reverse px-3 first:pl-0 last:pr-0">
            <dt className="mt-0.5 text-xs leading-snug text-secondary-text">{figure.label}</dt>
            <dd className="text-lg font-semibold leading-tight tracking-[-0.03em] tabular-nums">
              {figure.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default TripStatsCard;