import type { RouteBlock } from "../interfaces/transit";

export const journeyLeg = (block: RouteBlock) => {
  const modes = block.route?.transport_modes ?? [];
  const walking = modes.some((mode) => /^walk(?:ing)?$/i.test(mode));
  const label = walking ? "Walk" : modes.join(" / ") || "Transit";
  return { walking, label, modes };
};
