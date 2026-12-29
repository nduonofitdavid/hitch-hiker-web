import { journeyTotals } from "./format";
import { journeyLeg } from "./journeyLeg";
import type { PlannedTrip, RouteBlock } from "../interfaces/transit";

export type TravelMode = "transit" | "car";
export type LegKind = "walk" | "bus" | "train" | "car" | "change";

export interface RouteOption {
  trip: PlannedTrip;
  mode: TravelMode;
  tags: string[];
  totals: { price: number; time: number; distance: number };
}

export interface RouteResults {
  options: RouteOption[];
  errors: Partial<Record<TravelMode, string>>;
}

export const legKind = (block: RouteBlock): Exclude<LegKind, "change"> => {
  const { walking, modes } = journeyLeg(block);
  if (walking) return "walk";
  if (modes.some((mode) => /train|rail/i.test(mode))) return "train";
  return modes.some((mode) => /car|taxi|cab/i.test(mode)) ? "car" : "bus";
};

/** Each leg in order, with a change wherever one ride follows another. */
export const legChain = (blocks: readonly RouteBlock[]) => blocks.reduce<LegKind[]>((chain, block) => {
  const kind = legKind(block);
  const previous = chain.at(-1);
  if (previous && previous !== "walk" && kind !== "walk") chain.push("change");
  chain.push(kind);
  return chain;
}, []);

export const countChanges = (blocks: readonly RouteBlock[]) => Math.max(0, blocks.filter((block) => legKind(block) !== "walk").length - 1);

const signature = ({ route_blocks: blocks }: PlannedTrip) => JSON.stringify(blocks.map((block) => [block.route_id, block.start_node?.name, block.stop_node?.name, block.route?.price, block.route?.time]));

/** The cheapest and the fastest plan are often the same trip, which then carries both tags. */
export const routeOptions = (plans: { trip: PlannedTrip; mode: TravelMode; tag?: string }[]) => {
  const options = new Map<string, RouteOption>();
  plans.forEach(({ trip, mode, tag }) => {
    const key = `${mode}:${signature(trip)}`;
    const option = options.get(key) ?? { trip, mode, tags: [], totals: journeyTotals(trip.route_blocks) };
    if (tag) option.tags.push(tag);
    options.set(key, option);
  });
  return [...options.values()];
};

export const sortOptions = (options: readonly RouteOption[], by: "price" | "time") =>
  [...options].sort((a, b) => a.totals[by] - b.totals[by] || a.totals.time - b.totals.time);
