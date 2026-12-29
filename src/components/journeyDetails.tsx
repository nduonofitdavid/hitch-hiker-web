import { useState } from "react";
import axios from "axios";
import { ArrowDownUp, ArrowLeft, Check, ChevronLeft, CircleCheck, Clock3, LoaderCircle, MapPin } from "lucide-react";
import JourneySteps, { ReportRouteLink } from "./journeySteps";
import Padi from "../brand/padi";
import { Distance } from "./travelIcons";
import { legKind } from "../common/routeOptions";
import { saveTripOffline } from "../common/offline";
import { lookInSession } from "../common/session";
import { acceptTrip, apiErrorMessage, completeTrip } from "../common/transit";
import { formatDistance, formatDuration, formatFare, journeyTotals } from "../common/format";
import type { RouteBlock } from "../interfaces/transit";

type JourneyDetailsProps = {
  /** A saved trip. A new plan has no id until it is accepted, only its token. */
  tripId?: string;
  tripToken?: string;
  from: string;
  to: string;
  blocks: RouteBlock[];
  status?: 0 | 1;
  totals?: { price: number; time: number; distance: number };
  onComplete?: () => void;
  backLabel: string;
  onClose: () => void;
  /** Offered while the journey is still a plan. */
  onSwap?: () => void;
  onPlanAgain?: () => void;
};

const JourneyDetails = ({ tripId, tripToken, from, to, blocks, status = 0, totals = journeyTotals(blocks), onComplete, backLabel, onClose, onSwap, onPlanAgain }: JourneyDetailsProps) => {
  const [savedId, setSavedId] = useState(tripId);
  const [expired, setExpired] = useState(false);
  const [completed, setCompleted] = useState(status === 1);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const accept = async () => {
    if (!tripToken) return;
    setPending(true);
    setError("");
    try {
      const saved = await acceptTrip(tripToken);
      setSavedId(saved.id);
      const token = lookInSession("auth_token");
      if (token) void saveTripOffline(saved.id, token);
    } catch (error) {
      setExpired(axios.isAxiosError(error) && error.response?.status === 400);
      setError(apiErrorMessage(error));
    } finally { setPending(false); }
  };

  const finish = async () => {
    if (!savedId) return;
    setPending(true);
    setError("");
    try {
      await completeTrip(savedId);
      setCompleted(true);
      onComplete?.();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 409) { setCompleted(true); onComplete?.(); }
      else setError(apiErrorMessage(error));
    } finally { setPending(false); }
  };

  // One reportable ride gets a single link under the button. Several each carry their own.
  const reportable = blocks.filter((block) => block.route_id && legKind(block) !== "walk");
  const onlyReport = reportable.length === 1 ? reportable[0] : null;
  const spinner = <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />;

  return (
    <section className="flex min-h-0 flex-1 flex-col" aria-label="Journey details">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-3 scrollbar-none tablet:px-5 tablet:pt-4">
        <div className="flex items-center justify-between gap-3 tablet:flex-wrap">
          {/* Phones have this button over the map */}
          <button type="button" className="app-icon-button -ml-2.5 max-tablet:hidden" aria-label={backLabel} title={backLabel} onClick={onClose}><ChevronLeft size={20} aria-hidden="true" /></button>
          <h1 className="app-title min-w-0 text-lg break-words tablet:order-last tablet:basis-full tablet:text-[22px]">To {to}</h1>
          <span className={`inline-flex h-[22px] shrink-0 items-center rounded-full px-[9px] text-[11px] font-semibold ${completed ? "bg-accent-green text-white" : savedId ? "bg-accent-amber text-white" : "bg-icon-tile text-icon-tile-text"}`}>{completed ? "Completed" : savedId ? "Planned" : "Not saved"}</span>
        </div>
        <p className="mt-3 text-xs leading-4 text-secondary-text">Estimated fare</p>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="app-title text-[26px] leading-[1.15] tablet:text-[28px]">{formatFare(totals.price)}</span>
          <span className="flex gap-4 text-[13px] font-medium">
            <span className="inline-flex items-center gap-1.5"><Clock3 size={16} className="text-primary" aria-hidden="true" />{formatDuration(totals.time)}</span>
            <span className="inline-flex items-center gap-1.5"><Distance size={16} className="text-accent-purple" aria-hidden="true" />{formatDistance(totals.distance)}</span>
          </span>
        </div>
        <div className="mt-3.5 h-px bg-divider tablet:hidden" />
        <div className="mt-4 hidden items-center gap-1 rounded-[18px] bg-field py-1 pr-1.5 pl-3.5 text-sm font-medium tablet:flex">
          <div className="min-w-0 flex-1">
            <p className="flex min-h-11 items-center gap-3"><span className="grid w-[18px] place-items-center"><span className="size-3 rounded-full border-[3.5px] border-accent-green" /></span><span className="sr-only">From </span><span className="truncate">{from}</span></p>
            <div className="ml-[30px] h-px bg-divider" />
            <p className="flex min-h-11 items-center gap-3"><MapPin size={18} className="shrink-0 text-accent-red" aria-hidden="true" /><span className="sr-only">To </span><span className="truncate">{to}</span></p>
          </div>
          {onSwap && <button type="button" className="app-icon-button" aria-label="Plan the return journey" title="Plan the return journey" onClick={onSwap}><ArrowDownUp size={18} aria-hidden="true" /></button>}
        </div>
        <h2 className="app-section-title mt-5 mb-1.5 max-tablet:sr-only">Your steps</h2>
        <div className="max-tablet:mt-2.5"><JourneySteps blocks={blocks} reportEach={!onlyReport} /></div>
        <div className="mt-5 flex items-center gap-3.5 max-tablet:hidden">
          <Padi pose="phone" eyes="look" motion="read" tone="green" width={54} />
          <p className="text-xs leading-[17px] text-secondary-text">Fares and times are estimates. Ask at the stop before you board.</p>
        </div>
      </div>
      <div className="shrink-0 px-4 pt-2 pb-tab-bar tablet:px-5">
        {error && <p role="alert" className="mb-3 rounded-2xl bg-error-bg p-3.5 text-[13px] leading-relaxed text-error-text">{error}</p>}
        {completed ? <p className="flex min-h-[46px] items-center justify-center gap-2 text-sm font-semibold text-accent-green"><CircleCheck size={17} aria-hidden="true" />Journey completed</p>
          : !savedId ? <button type="button" className="app-button disabled:cursor-wait" disabled={pending} onClick={() => expired ? (onPlanAgain ?? onClose)() : void accept()}>{pending ? spinner : expired ? <ArrowLeft size={17} aria-hidden="true" /> : <Check size={17} aria-hidden="true" />}{pending ? "Saving your trip…" : expired ? "Plan again" : "Accept trip"}</button>
          : <button type="button" className="app-button disabled:cursor-wait" disabled={pending} onClick={() => void finish()}>{pending ? spinner : <Check size={17} aria-hidden="true" />}{pending ? "Completing…" : "Mark as completed"}</button>}
        {onlyReport && <ReportRouteLink block={onlyReport} className="mx-auto mt-1 flex min-h-9 w-fit items-center gap-2 text-[13px] font-semibold text-secondary-text hover:text-main-text" />}
      </div>
    </section>
  );
};

export default JourneyDetails;
