import { api, authorization } from "./api";
import type { AdminActivityPagination, AdminRecord, AdminTrip, AdminTripDetail, AdminTripFilters, AuditFilters } from "../interfaces/adminActivity";

const getList = async <T>(path: string, params: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<T[]> => {
  const { data } = await api.get<T[]>(path, { params, headers: authorization(), signal });
  if (!Array.isArray(data)) throw new Error("We couldn’t read the server’s response. Please try again.");
  return data;
};

export const listAdminRecords = ({ offset, limit, action, performedBy }: AdminActivityPagination & AuditFilters, signal?: AbortSignal) => getList<AdminRecord>("/admin/records", { offset, limit, action, performed_by: performedBy }, signal);

export const listAdminTrips = ({ offset, limit, tripId, userId }: AdminActivityPagination & AdminTripFilters, signal?: AbortSignal) => getList<AdminTrip>("/admin/trips", { offset, limit, trip_id: tripId, user_id: userId }, signal);

export const getAdminTrip = async (id: string, signal?: AbortSignal) => {
  const { data } = await api.get<AdminTripDetail>(`/admin/trips/${encodeURIComponent(id)}`, { headers: authorization(), signal });
  if (!Array.isArray(data.itinerary)) throw new Error("We couldn’t read this journey. Please try again.");
  return data;
};
