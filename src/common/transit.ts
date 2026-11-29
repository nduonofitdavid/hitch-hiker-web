import { api, authorization } from "./api";
import type { City, Endpoint, Place, PlaceType, PlannedTrip, StoredTrip, TransitStop } from "../interfaces/transit";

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
  if (!data.trip_id || !Array.isArray(data.route_blocks)) throw new Error("We couldn’t read this journey. Please try again.");
  return data;
};

export const listTrips = ({ offset, limit, startDate, endDate }: { offset: number; limit: number; startDate?: string; endDate?: string }, signal?: AbortSignal) => {
  const start = startDate ? new Date(`${startDate}T00:00:00`).toISOString() : undefined;
  const end = endDate ? new Date(`${endDate}T23:59:59.999`).toISOString() : undefined;
  return getList<StoredTrip>("/user/trips/summary", { offset, limit, start_date: start, end_date: end }, signal);
};

export const completeTrip = async (id: string) => {
  await api.post(`/trip/complete/${encodeURIComponent(id)}`, {}, { headers: authorization() });
};
