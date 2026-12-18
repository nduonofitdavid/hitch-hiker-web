import type { WalkingPoint } from "../interfaces/walking";

export const parseWalkingGeometry = (text: string): WalkingPoint[] => {
  let points: unknown;
  try { points = JSON.parse(text); }
  catch { throw new Error("Enter the path as a JSON array of [longitude, latitude] pairs."); }
  if (!Array.isArray(points) || points.length < 2 || points.length > 10000) {
    throw new Error("A walking path needs between 2 and 10,000 points.");
  }
  if (!points.every((point) => Array.isArray(point) && point.length === 2 &&
    typeof point[0] === "number" && Number.isFinite(point[0]) && Math.abs(point[0]) <= 180 &&
    typeof point[1] === "number" && Number.isFinite(point[1]) && Math.abs(point[1]) <= 90)) {
    throw new Error("Each path point must contain a valid longitude (−180 to 180) followed by latitude (−90 to 90).");
  }
  return points as WalkingPoint[];
};
