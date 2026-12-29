import { api, authorization } from "./api";
import type { City, Endpoint, Place, PlaceType, PlannedTrip, StoredTrip, TransitStop, TripSummary, UserStats } from "../interfaces/transit";

export { apiErrorMessage } from "./api";

const getList = async <T>(path: string, params: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<T[]> => {
  const { data } = await api.get<T[]>(path, { params, headers: authorization(), signal });
  if (!Array.isArray(data)) throw new Error("We couldn’t read the server’s response. Please try again.");
  return data;
};

export const listCities = (signal?: AbortSignal) => getList<City>("/ye/city", { name: "Abuja" }, signal);
export const listStops = (city: string, offset = 0, signal?: AbortSignal) => getList<TransitStop>("/ye/stops", { city, offset, limit: 100 }, signal);
export const listPlaces = (city: string, offset = 0, signal?: AbortSignal) => getList<Place>("/places/", { city, offset, limit: 100 }, signal);
export const listPlaceTypes = (signal?: AbortSignal) => getList<PlaceType>("/ye/place-types", { limit: 100 }, signal);

export const planTrip = async (origin: Endpoint, destination: Endpoint, mode: "transit" | "car", preference: 0 | 1, signal?: AbortSignal) => {
  const betweenStops = mode === "transit" && origin.kind === "stop" && destination.kind === "stop" && origin.id && destination.id;
  const path = betweenStops ? "/trip/" : mode === "car" ? "/trip/default" : "/trip/transit";
  const payload = betweenStops ? undefined : {
    start_latitude: origin.latitude, start_longitude: origin.longitude,
    stop_latitude: destination.latitude, stop_longitude: destination.longitude,
  };
  const params = betweenStops ? { start_id: origin.id, end_id: destination.id, optimize_by: preference } : mode === "transit" ? { optimize_by: preference } : undefined;
  const { data } = await api.post<PlannedTrip>(path, payload, { params, headers: authorization(), signal });
  if (!data.trip_token || !Array.isArray(data.route_blocks)) throw new Error("We couldn’t read this journey. Please try again.");
  return data;
};

export const acceptTrip = async (tripToken: string, signal?: AbortSignal) => {
  const { data } = await api.post<StoredTrip>("/trip/accept", { trip_token: tripToken }, { headers: authorization(), signal });
  return data;
};

export const listTrips = ({ offset, limit, startDate, endDate }: { offset: number; limit: number; startDate?: string; endDate?: string }, signal?: AbortSignal) => {
  const start = startDate ? new Date(`${startDate}T00:00:00`).toISOString() : undefined;
  const end = endDate ? new Date(`${endDate}T23:59:59.999`).toISOString() : undefined;
  return getList<TripSummary>("/user/trips/summary", { offset, limit, start_date: start, end_date: end }, signal);
};

export const getTrip = async (id: string, signal?: AbortSignal) => {
  const { data } = await api.get<StoredTrip>(`/user/trips/${encodeURIComponent(id)}`, { headers: authorization(), signal });
  if (!Array.isArray(data.itinerary)) throw new Error("We couldn’t read this journey. Please try again.");
  return data;
};

export interface TripHistoryCache {
  trips: TripSummary[];
  nextOffset: number;
  hasMore: boolean;
}

// The API paginates mixed trip statuses. Fill each displayed page from cached
// batches so planned journeys cannot hide older completed journeys.
export const listTripPage = async (history: TripHistoryCache, { tripStatus, offset, limit, ...dates }: { tripStatus: 0 | 1; offset: number; limit: number; startDate?: string; endDate?: string }, signal?: AbortSignal) => {
  let matching = history.trips.filter((trip) => trip.trip_status === tripStatus);
  while (matching.length < offset + limit && history.hasMore) {
    const batch = await listTrips({ offset: history.nextOffset, limit: 100, ...dates }, signal);
    signal?.throwIfAborted();
    const known = new Set(history.trips.map((trip) => trip.id));
    history.trips.push(...batch.filter((trip) => !known.has(trip.id)));
    history.nextOffset += batch.length;
    history.hasMore = batch.length === 100;
    matching = history.trips.filter((trip) => trip.trip_status === tripStatus);
  }
  return matching.slice(offset, offset + limit);
};

export const completeTrip = async (id: string) => {
  await api.post(`/trip/complete/${encodeURIComponent(id)}`, {}, { headers: authorization() });
};

export const getUserStats = async (signal?: AbortSignal) => {
  const { data } = await api.get<UserStats>("/user/stats", { headers: authorization(), signal });
  return data;
};
