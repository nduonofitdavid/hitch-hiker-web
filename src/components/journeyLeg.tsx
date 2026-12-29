import { BusFront, CarFront, Footprints, TrainFront } from "lucide-react";
import { formatDistance, formatDuration, formatFare } from "../common/format";
import { journeyLeg } from "../common/journeyLeg";
import type { RouteBlock } from "../interfaces/transit";

const TimelinePoint = ({ label, name, end = false }: { label: string; name: string; end?: boolean }) => (
  <div className="flex items-center">
    <span className="grid w-11 shrink-0 place-items-center"><span className={`size-[18px] rounded-full border-4 border-action ${end ? "bg-action" : "bg-surface"}`} aria-hidden="true" /></span>
    <div className="min-w-0 pl-3.5">
      <p className="text-xs leading-[1.45] text-secondary-text">{label}</p>
      <p className="text-base leading-snug font-semibold">{name}</p>
    </div>
  </div>
);

/* One stage: the point where it starts, the ride or walk, and the final stop after the last stage. */
const JourneyLeg = ({ block, index, last, showReferences = false }: {
  block: RouteBlock; index: number; last: boolean; showReferences?: boolean;
}) => {
  const { walking, label, modes } = journeyLeg(block);
  const Icon = walking ? Footprints : modes.some((mode) => /train|rail/i.test(mode)) ? TrainFront : modes.some((mode) => /car|taxi|cab/i.test(mode)) ? CarFront : BusFront;
  const estimated = /estimate|approximation/.test(block.geometry_source);

  return <li>
    <TimelinePoint label={index === 0 ? "Start" : walking ? "Get off" : "Board"} name={block.start_node?.name ?? (index === 0 ? "Starting point" : "Continue from the previous stop")} />
    <div className="flex">
      <span className="grid w-11 shrink-0 place-items-center py-1.5" aria-hidden="true"><span className={`h-full border-l-3 border-action ${walking ? "border-dotted" : ""}`} /></span>
      <div className="my-2.5 ml-3.5 flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl bg-field px-4 py-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-selected-item text-primary"><Icon size={19} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h3 className="text-[15px] leading-snug font-semibold">{label}{block.route && ` · ${formatDuration(block.route.time)}`}</h3>
          <p className="mt-0.5 text-[13px] leading-snug text-secondary-text">{walking ? "No fare" : formatFare(block.route?.price ?? 0)}{block.distance != null && ` · ${estimated ? "Est. " : ""}${formatDistance(block.distance)}`}</p>
          {showReferences && block.route_id && <p className="mt-2 break-all font-mono text-[10px] text-secondary-text">Route: {block.route_id}</p>}
        </div>
      </div>
    </div>
    {last && <TimelinePoint label={walking ? "Arrive" : "Get off"} name={block.stop_node?.name ?? "Destination"} end />}
  </li>;
};

export default JourneyLeg;
