import { api, authorization } from "./api";
import type { WalkingSegment, WalkingSegmentInput } from "../interfaces/walking";

const path = "/admin/walking-segments";

export const listWalkingSegments = async (offset = 0, signal?: AbortSignal) => {
  const { data } = await api.get<WalkingSegment[]>(path, { params: { offset, limit: 21 }, headers: authorization(), signal });
  if (!Array.isArray(data)) throw new Error("We couldn’t read the walking transfers. Please try again.");
  return data;
};

export const saveWalkingSegment = async (payload: WalkingSegmentInput, id?: string, signal?: AbortSignal) => {
  const { data } = await api.request<WalkingSegment>({
    url: id ? `${path}/${encodeURIComponent(id)}` : path,
    method: id ? "put" : "post", data: payload, headers: authorization(), signal,
  });
  return data;
};

export const setWalkingSegmentActivity = async (id: string, isActive: boolean, signal?: AbortSignal) => {
  const { data } = await api.put<WalkingSegment>(`${path}/${encodeURIComponent(id)}/activity`, undefined, {
    params: { is_active: isActive }, headers: authorization(), signal,
  });
  return data;
};
