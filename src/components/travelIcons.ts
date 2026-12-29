import { createLucideIcon } from "lucide-react";

// Drawn to sit beside Lucide's icons, which have no walking person or journey line.
export const Walk = createLucideIcon("Walk", [
  ["circle", { cx: "13", cy: "4.5", r: "1.8", key: "head" }],
  ["path", { d: "M10 21l2.2-6.5L15 17v4M8.5 11.5l2.5-4 3.5 1.5 1.5 3.5M12.2 14.5L11 8", key: "body" }],
]);

export const Distance = createLucideIcon("Distance", [
  ["path", { d: "M4 17l5-10 4 7 3-4 4 7", key: "line" }],
]);
