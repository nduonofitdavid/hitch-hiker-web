import type { Coordinates, RouteBlock } from "../interfaces/transit";

export interface JourneyStop {
  coordinates: Coordinates;
  name: string;
  orders: number[];
  isOrigin: boolean;
  isDestination: boolean;
}

interface JourneyNode {
  coordinates: Coordinates;
  name?: string;
}

const sameLocation = (a: Coordinates, b: Coordinates) =>
  Math.abs(a[0] - b[0]) <= 0.000001 &&
  Math.abs(a[1] - b[1]) <= 0.000001;

const validCoordinates = (coordinates: Coordinates | undefined): coordinates is Coordinates =>
  !!coordinates && Number.isFinite(coordinates[0]) && Number.isFinite(coordinates[1]) &&
  Math.abs(coordinates[0]) <= 90 && Math.abs(coordinates[1]) <= 180;

function endpoint(
  node: RouteBlock["start_node"],
  fallback: Coordinates | undefined,
): JourneyNode | undefined {
  const coordinates: Coordinates | undefined = node
    ? [node.latitude, node.longitude]
    : undefined;

  if (validCoordinates(coordinates)) {
    return { coordinates, name: node?.name.trim() || undefined };
  }
  if (validCoordinates(fallback)) return { coordinates: [...fallback] };
}

/** Journey visits follow leg endpoints; geometry vertices are never extra stops. */
export function getJourneyStops(blocks: readonly RouteBlock[]): JourneyStop[] {
  const visits: JourneyNode[] = [];

  for (const block of [...blocks].sort((a, b) => a.route_position - b.route_position)) {
    const nodes = [
      endpoint(block.start_node, block.route_geometry[0]),
      endpoint(block.stop_node, block.route_geometry.at(-1)),
    ];

    for (const node of nodes) {
      if (!node) continue;
      const previous = visits.at(-1);
      if (previous && sameLocation(previous.coordinates, node.coordinates)) {
        previous.name ||= node.name;
      } else {
        visits.push(node);
      }
    }
  }

  const stops: JourneyStop[] = [];
  visits.forEach((visit, index) => {
    const order = index + 1;
    const existing = stops.find((stop) => sameLocation(stop.coordinates, visit.coordinates));
    if (existing) {
      existing.orders.push(order);
      existing.isDestination ||= order === visits.length;
      if (visit.name) existing.name = visit.name;
    } else {
      stops.push({
        coordinates: visit.coordinates,
        name: visit.name || `Journey stop ${order}`,
        orders: [order],
        isOrigin: order === 1,
        isDestination: order === visits.length,
      });
    }
  });

  return stops;
}
