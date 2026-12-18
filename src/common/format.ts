import type { RouteBlock, TripSummary } from "../interfaces/transit";

export const formatFare = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(value);
export const formatDistance = (metres: number) => metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(1)} km`;
export const formatDuration = (minutes: number) => {
  const rounded = Math.ceil(minutes);
  return rounded < 60 ? `${rounded} min` : `${Math.floor(rounded / 60)} hr${rounded % 60 ? ` ${rounded % 60} min` : ""}`;
};

export const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(date);
};

export const journeyTotals = (blocks: RouteBlock[]) => blocks.reduce((total, block) => ({
  price: total.price + (block.route?.price ?? 0),
  time: total.time + (block.route?.time ?? 0),
  distance: total.distance + (block.distance ?? 0),
}), { price: 0, time: 0, distance: 0 });

export const tripLabel = (trip: TripSummary & { itinerary?: RouteBlock[] }, catalogue: { name: string; latitude: number; longitude: number }[] = []) => {
  const nameAt = (latitude: number, longitude: number) => catalogue.find((item) => Math.abs(item.latitude - latitude) < 0.000001 && Math.abs(item.longitude - longitude) < 0.000001)?.name ?? `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;
  return {
    from: trip.itinerary?.find((block) => block.start_node)?.start_node?.name ?? nameAt(trip.start_latitude, trip.start_longitude),
    to: trip.itinerary?.findLast((block) => block.stop_node)?.stop_node?.name ?? nameAt(trip.stop_latitude, trip.stop_longitude),
  };
};
