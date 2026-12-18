import type { RouteBlock } from "../interfaces/transit";

export const journeyLeg = (block: RouteBlock) => {
  const modes = block.route?.transport_modes ?? [];
  const walking = block.leg_type ? block.leg_type !== "ride" : modes.some((mode) => /^walk(?:ing)?$/i.test(mode));
  const label = block.leg_type === "transfer_walk" ? "Walk to the next boarding point"
    : block.leg_type === "access_walk" ? "Walk to your boarding point"
    : block.leg_type === "egress_walk" ? "Walk to your destination"
    : walking ? "Walk" : modes.join(" / ") || "Transit";
  return { walking, label, modes };
};
