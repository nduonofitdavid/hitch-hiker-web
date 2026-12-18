import { api, authorization } from "./api";
import type { AdminPlace, AdminPlaceInput, AdminRoute, AdminRouteInput, AdminStop, AdminStopInput, CatalogueLookups, LookupInput, LookupItem, LookupKind } from "../interfaces/adminCatalogue";

const getList = async <T>(path: string, params: Record<string, string | number | undefined>, signal?: AbortSignal) => {
  const { data } = await api.get<T[]>(path, { params, headers: authorization(), signal });
  if (!Array.isArray(data)) throw new Error("We couldn’t load the catalogue. Please try again.");
  return data;
};
const lookupPaths: Record<LookupKind, string> = { countries: "/ye/country", cities: "/ye/city", modes: "/ye/transport-modes", types: "/ye/place-types" };
export const listAdminLookups = async <K extends LookupKind>(kind: K, offset = 0, signal?: AbortSignal): Promise<CatalogueLookups[K]> => getList(lookupPaths[kind], { offset, limit: 100 }, signal) as Promise<CatalogueLookups[K]>;
export const listAdminStops = (offset: number, city?: string, limit = 21, signal?: AbortSignal) => getList<AdminStop>("/ye/stops", { offset, limit, city: city || undefined }, signal);
export const listAdminPlaces = (offset: number, city?: string, limit = 21, signal?: AbortSignal) => getList<AdminPlace>("/places/", { offset, limit, city: city || undefined }, signal);
export const listAdminRoutes = (offset: number, signal?: AbortSignal) => getList<AdminRoute>("/admin/routes", { offset, limit: 21 }, signal);

export const searchAdminStops = (name: string, isActive = true, signal?: AbortSignal) => {
  const term = name.trim();
  if (term.length < 2) return Promise.resolve<AdminStop[]>([]);
  return getList<AdminStop>("/admin/stops/search", { name: term, is_active: String(isActive), limit: 11 }, signal);
};

export const getAdminStop = async (id: string, signal?: AbortSignal) => {
  const stops = await getList<AdminStop>("/admin/stops/search", { stop_id: id, limit: 1 }, signal);
  if (!stops[0]) throw new Error("This stop is no longer available. Search for a replacement.");
  return stops[0];
};

const save = async <T>(path: string, payload: unknown, editing: boolean, signal?: AbortSignal) => {
  const { data } = await api.request<T>({ url: path, method: editing ? "put" : "post", data: payload, headers: authorization(), signal });
  return data;
};
export const saveAdminStop = (payload: AdminStopInput, id?: string, signal?: AbortSignal) => save<AdminStop>(id ? `/admin/stops/update/${encodeURIComponent(id)}` : "/admin/stops/add", payload, Boolean(id), signal);
export const saveAdminPlace = (payload: AdminPlaceInput, id?: string, signal?: AbortSignal) => save<AdminPlace>(id ? `/admin/places/update/${encodeURIComponent(id)}` : "/admin/places/add", payload, Boolean(id), signal);
export const saveAdminRoute = (payload: AdminRouteInput, id?: string, signal?: AbortSignal) => save<AdminRoute>(id ? `/admin/routes/update/${encodeURIComponent(id)}` : "/admin/routes/add", payload, Boolean(id), signal);
export const setAdminAvailability = async (kind: "stops" | "routes", id: string, isActive: boolean, signal?: AbortSignal) => {
  const { data } = await api.put<AdminStop | AdminRoute>(`/admin/${kind}/active/${encodeURIComponent(id)}`, undefined, { params: { is_active: isActive }, headers: authorization(), signal });
  return data;
};
export const saveAdminLookup = async (kind: LookupKind, payload: LookupInput, id?: string, signal?: AbortSignal) => {
  const editing = Boolean(id);
  const paths: Record<LookupKind, string> = { countries: "country", cities: "city", modes: "transport-modes", types: "place-types" };
  if (kind === "countries") {
    const url = editing ? `/admin/country/update/${encodeURIComponent(id!)}` : `/admin/country/add/${encodeURIComponent(payload.name)}`;
    const { data } = await api.request<LookupItem>({ url, method: editing ? "put" : "post", params: editing ? { name: payload.name } : undefined, headers: authorization(), signal });
    return data;
  }
  const body = kind === "cities" ? { name: payload.name, country: payload.country } : kind === "types" ? { name: payload.name, description: payload.description } : { name: payload.name };
  return save<LookupItem>(`/admin/${paths[kind]}/${editing ? `update/${encodeURIComponent(id!)}` : kind === "cities" ? "add/" : "add"}`, body, editing, signal);
};
