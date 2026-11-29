import { useState } from "react";
import axios from "axios";
import { ArrowLeft, BusFront, CarTaxiFront, Check, CircleCheck, Flag, Footprints, LoaderCircle, TrainFront } from "lucide-react";
import { Link } from "react-router";
import { apiErrorMessage, completeTrip } from "../common/transit";
import { formatDistance, formatDuration, formatFare, journeyTotals } from "../common/format";
import type { RouteBlock } from "../interfaces/transit";

type JourneyDetailsProps = {
  tripId: string;
  blocks: RouteBlock[];
  status?: 0 | 1;
  totals?: { price: number; time: number; distance: number };
  onComplete?: () => void;
  onClose?: () => void;
};

const JourneyDetails = ({ tripId, blocks, status = 0, totals = journeyTotals(blocks), onComplete, onClose }: JourneyDetailsProps) => {
  const [completed, setCompleted] = useState(status === 1);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const finish = async () => {
    setPending(true);
    setError("");
    try {
      await completeTrip(tripId);
      setCompleted(true);
      onComplete?.();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 409) { setCompleted(true); onComplete?.(); }
      else setError(apiErrorMessage(error));
    } finally { setPending(false); }
  };

  return (
    <section className="px-5 py-5 tablet:px-6 tablet:py-6" aria-label="Journey details">
      {onClose && <button className="mb-4 inline-flex min-h-9 items-center gap-2 text-xs font-medium text-primary" onClick={onClose}><ArrowLeft size={15} aria-hidden="true" />Back</button>}
      <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold tracking-[-0.04em]">Your journey</h2><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium ${completed ? "bg-success-bg text-success-text" : "bg-selected-item text-primary"}`}>{completed && <Check size={12} aria-hidden="true" />}{completed ? "Completed" : "Planned"}</span></div>
      <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-divider pb-5"><span className="text-2xl font-semibold tracking-[-0.05em] text-primary">{formatFare(totals.price)}</span><span className="text-sm text-secondary-text">{formatDuration(totals.time)}</span><span className="text-sm text-secondary-text">{formatDistance(totals.distance)}</span></div>
      {blocks.length ? <ol className="mt-6 space-y-6">
        {blocks.map((block, index) => {
          const modes = block.route?.transport_modes ?? [];
          const walk = modes.some((mode) => mode.toLowerCase() === "walk");
          const Icon = walk ? Footprints : modes.some((mode) => /train|rail/i.test(mode)) ? TrainFront : modes.some((mode) => /car|taxi|cab/i.test(mode)) ? CarTaxiFront : BusFront;
          const mode = walk ? "Walk" : modes.join(" / ") || "Transit";
          const estimated = /estimate|approximation/.test(block.geometry_source);
          return <li key={`${block.route_position}-${index}`} className="relative flex gap-3.5">
            <span className={`relative z-1 grid size-9 shrink-0 place-items-center rounded-xl ${walk ? "bg-page text-secondary-text" : "bg-selected-item text-primary"}`}><Icon size={18} strokeWidth={1.6} aria-hidden="true" /></span>
            {index < blocks.length - 1 && <span className="absolute top-10 bottom-[-20px] left-[17px] w-px bg-divider" />}
            <div className="min-w-0 flex-1 pt-0.5"><h3 className="text-sm font-semibold">{mode}{block.route && <span className="ml-2 text-xs font-normal text-secondary-text">{formatDuration(block.route.time)}</span>}</h3><p className="mt-1.5 text-xs leading-relaxed text-secondary-text">{block.start_node?.name ?? (index === 0 ? "Starting point" : "Continue from the previous stop")}<span className="mx-1.5" aria-label="to">→</span>{block.stop_node?.name ?? (index === blocks.length - 1 ? "Destination" : "Next connection")}</p><p className="mt-2 text-[11px] text-secondary-text">{walk ? "No fare" : formatFare(block.route?.price ?? 0)}{block.distance != null && ` · ${estimated ? "Est. " : ""}${formatDistance(block.distance)}`}</p>{block.route_id && !walk && <Link to="/dashboard/contribute" state={{ targetType: "route", targetId: block.route_id }} className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-[10px] text-secondary-text hover:text-primary" aria-label={`Report an issue with ${block.start_node?.name ?? "this route"} to ${block.stop_node?.name ?? "the next stop"}`}><Flag size={11} aria-hidden="true" />Report this route</Link>}</div>
          </li>;
        })}
      </ol> : <p className="mt-5 text-sm text-secondary-text">There are no travel segments for this journey.</p>}
      <p className="mt-7 text-[11px] leading-relaxed text-secondary-text">Fares and travel times are estimates. Confirm your boarding point before setting off.</p>
      {error && <p role="alert" className="mt-4 rounded-lg bg-error-bg p-3 text-xs leading-relaxed text-error-text">{error}</p>}
      {completed ? <p className="mt-5 flex items-center gap-2 text-xs font-medium text-primary"><CircleCheck size={17} aria-hidden="true" />Journey completed</p> : <button className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-action px-4 text-sm font-semibold text-white hover:bg-action-hover disabled:cursor-wait disabled:opacity-60" disabled={pending} onClick={() => void finish()}>{pending ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <Check size={17} aria-hidden="true" />}{pending ? "Completing…" : "Mark as completed"}</button>}
    </section>
  );
};

export default JourneyDetails;
