import { BusFront, CarTaxiFront, Flag, Footprints, TrainFront } from "lucide-react";
import { Link } from "react-router";
import { formatDistance, formatDuration, formatFare } from "../common/format";
import { journeyLeg } from "../common/journeyLeg";
import type { RouteBlock } from "../interfaces/transit";

const JourneyLeg = ({ block, index, last, reportable = false, showReferences = false }: {
  block: RouteBlock; index: number; last: boolean; reportable?: boolean; showReferences?: boolean;
}) => {
  const { walking, label, modes } = journeyLeg(block);
  const Icon = walking ? Footprints : modes.some((mode) => /train|rail/i.test(mode)) ? TrainFront : modes.some((mode) => /car|taxi|cab/i.test(mode)) ? CarTaxiFront : BusFront;
  const estimated = /estimate|approximation/.test(block.geometry_source);

  return <li className="relative flex gap-3.5">
    <span className={`relative z-1 grid size-9 shrink-0 place-items-center rounded-xl ${walking ? "bg-page text-secondary-text" : "bg-selected-item text-primary"}`}><Icon size={18} strokeWidth={1.6} aria-hidden="true" /></span>
    {!last && <span className="absolute top-10 bottom-[-20px] left-[17px] w-px bg-divider" />}
    <div className="min-w-0 flex-1 pt-0.5">
      <h3 className="text-sm font-semibold">{label}{block.route && <span className="ml-2 text-xs font-normal text-secondary-text">{formatDuration(block.route.time)}</span>}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-secondary-text">{block.start_node?.name ?? (index === 0 ? "Starting point" : "Continue from the previous stop")}<span className="mx-1.5" aria-label="to">→</span>{block.stop_node?.name ?? (last ? "Destination" : "Next connection")}</p>
      <p className="mt-2 text-[11px] text-secondary-text">{walking ? "No fare" : formatFare(block.route?.price ?? 0)}{block.distance != null && ` · ${estimated ? "Est. " : ""}${formatDistance(block.distance)}`}</p>
      {reportable && block.route_id && !walking && <Link to="/dashboard/contribute" state={{ targetType: "route", targetId: block.route_id }} className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-[10px] text-secondary-text hover:text-primary" aria-label={`Report an issue with ${block.start_node?.name ?? "this route"} to ${block.stop_node?.name ?? "the next stop"}`}><Flag size={11} aria-hidden="true" />Report this route</Link>}
      {showReferences && (block.walking_segment_id || block.route_id) && <p className="mt-2 break-all font-mono text-[10px] text-secondary-text">{block.walking_segment_id ? "Walking transfer" : "Route"}: {block.walking_segment_id ?? block.route_id}</p>}
    </div>
  </li>;
};

export default JourneyLeg;
