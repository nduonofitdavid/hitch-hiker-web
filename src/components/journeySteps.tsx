import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeftRight, BusFront, CarFront, Flag, MapPin, TrainFront } from "lucide-react";
import { Link } from "react-router";
import IconTile, { type TileTone } from "./iconTile";
import { Walk } from "./travelIcons";
import { formatDistance, formatDuration, formatFare } from "../common/format";
import { legKind } from "../common/routeOptions";
import type { RouteBlock } from "../interfaces/transit";

export const ReportRouteLink = ({ block, className = "app-link min-h-8" }: { block: RouteBlock; className?: string }) => (
  <Link to="/dashboard/contribute" state={{ targetType: "route", targetId: block.route_id }} className={className} aria-label={`Report an issue with ${block.start_node?.name ?? "this route"} to ${block.stop_node?.name ?? "the next stop"}`}><Flag size={15} className="text-accent-red" aria-hidden="true" />Report this route</Link>
);

const rides = { bus: { icon: BusFront, tone: "blue", verb: "Ride" }, train: { icon: TrainFront, tone: "blue", verb: "Ride" }, car: { icon: CarFront, tone: "orange", verb: "Drive" } } as const;

const Step = ({ icon, tone, title, detail, time, children }: { icon: LucideIcon; tone: TileTone; title: string; detail: string; time?: string; children?: ReactNode }) => (
  <li className="flex items-center gap-3 py-2">
    <IconTile icon={icon} tone={tone} size="row" />
    <span className="min-w-0 flex-1">
      <span className="block text-sm leading-[19px] font-medium">{title}</span>
      <span className="block text-xs leading-4 text-secondary-text">{detail}</span>
      {children}
    </span>
    {time && <span className="shrink-0 text-[13px] text-secondary-text">{time}</span>}
  </li>
);

/* The journey as things to do, in order: get to the first stop, ride, change, get off. */
const JourneySteps = ({ blocks, reportEach }: { blocks: RouteBlock[]; reportEach: boolean }) => {
  const first = blocks[0];
  const last = blocks.at(-1);
  if (!first || !last) return <p className="py-2 text-sm text-secondary-text">There are no travel segments for this journey.</p>;
  const startsWith = legKind(first);
  const endsWith = legKind(last);
  const startName = first.start_node?.name;
  const endName = last.stop_node?.name ?? "your destination";

  return <ol className="-my-1">
    {startsWith === "bus" || startsWith === "train"
      ? <Step icon={Walk} tone="green" title={startName ? `Walk to ${startName}` : "Go to your first stop"} detail="Your starting stop" />
      : <Step icon={MapPin} tone="green" title={startName ? `Start at ${startName}` : "Start your journey"} detail="Your starting point" />}
    {blocks.map((block, index) => {
      const kind = legKind(block);
      const key = `${block.route_position}-${index}`;
      const time = block.route ? formatDuration(block.route.time) : undefined;
      const distance = block.distance != null ? `${/estimate|approximation/.test(block.geometry_source) ? "Est. " : ""}${formatDistance(block.distance)}` : null;
      const to = block.stop_node?.name ?? (index === blocks.length - 1 ? "your destination" : "the next stop");
      if (kind === "walk") return <Step key={key} icon={Walk} tone="green" title={`Walk to ${to}`} detail={distance ?? "No fare"} time={time} />;
      const { icon, tone, verb } = rides[kind];
      const previous = blocks[index - 1];
      return [
        previous && legKind(previous) !== "walk" && <Step key={`${key}-change`} icon={ArrowLeftRight} tone="purple" title={`Change at ${block.start_node?.name ?? "this stop"}`} detail="Get off and board your next ride" />,
        <Step key={key} icon={icon} tone={tone} title={`${verb} to ${to}`} detail={[distance, formatFare(block.route?.price ?? 0)].filter(Boolean).join(" · ")} time={time}>{reportEach && block.route_id && <ReportRouteLink block={block} />}</Step>,
      ];
    })}
    <Step icon={Flag} tone="red" title={`${endsWith === "bus" || endsWith === "train" ? "Get off" : "Arrive"} at ${endName}`} detail="You have arrived" />
  </ol>;
};

export default JourneySteps;
