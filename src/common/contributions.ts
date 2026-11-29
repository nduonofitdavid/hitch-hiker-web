import axios from "axios";
import { api, apiErrorMessage, authorization } from "./api";
import type { ContributionTarget, ContributorProfile, ContributorStatus, PlaceProposal, RouteProposal, StopProposal, SubmissionReceipt, TransportMode } from "../interfaces/contributions";

export const contributorStatusFromError = (error: unknown): ContributorStatus | null => {
  if (!axios.isAxiosError(error)) return null;
  const detail = error.response?.data?.detail;
  if (typeof detail !== "string") return null;
  if (error.response?.status === 403 && detail.includes("pending activation")) return "pending";
  if (error.response?.status === 404 && detail.includes("dont have a contributor profile")) return "not-registered";
  return null;
};

export const getContributorStatus = async (signal?: AbortSignal): Promise<ContributorStatus> => {
  try {
    await api.get("/contribute/validate", { headers: authorization(), signal });
    return "active";
  } catch (error) {
    const status = contributorStatusFromError(error);
    if (status) return status;
    throw error;
  }
};

export const requestContributorAccess = async (signal?: AbortSignal) => {
  const { data } = await api.post<ContributorProfile>("/contribute/register", undefined, { headers: authorization(), signal });
  return data;
};

export const listTransportModes = async (signal?: AbortSignal) => {
  const { data } = await api.get<TransportMode[]>("/ye/transport-modes", { params: { limit: 100 }, headers: authorization(), signal });
  if (!Array.isArray(data)) throw new Error("We couldn’t load travel modes. Please try again.");
  return data;
};

export const addStop = async (payload: StopProposal, signal?: AbortSignal) => {
  const { data } = await api.post<SubmissionReceipt>("/contribute/stop/add", payload, { headers: authorization(), signal });
  return data;
};

export const addRoute = async (payload: RouteProposal, signal?: AbortSignal) => {
  const { data } = await api.post<SubmissionReceipt>("/contribute/route/add", payload, { headers: authorization(), signal });
  return data;
};

export const addPlace = async (payload: PlaceProposal, signal?: AbortSignal) => {
  const { data } = await api.post<SubmissionReceipt>("/contribute/place/add", payload, { headers: authorization(), signal });
  return data;
};

export const updatePlace = async (id: string, payload: PlaceProposal, signal?: AbortSignal) => {
  const { data } = await api.put<SubmissionReceipt>(`/contribute/place/update/${encodeURIComponent(id)}`, payload, { headers: authorization(), signal });
  return data;
};

export const reportCatalogueIssue = async (type: ContributionTarget, id: string, reason: string, signal?: AbortSignal) => {
  const { data } = await api.post<SubmissionReceipt>(`/contribute/${type}/flag/${encodeURIComponent(id)}`, undefined, { params: { reason }, headers: authorization(), signal });
  return data;
};

export const requestArchival = async (type: ContributionTarget, id: string, reason: string, signal?: AbortSignal) => {
  const { data } = await api.post<SubmissionReceipt>(`/contribute/${type}/${encodeURIComponent(id)}/request-deletion`, undefined, { params: { reason }, headers: authorization(), signal });
  return data;
};

export const contributionErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string" && detail.includes("pending activation")) return "Your contributor profile is waiting for an administrator to activate it. You can still report an issue below.";
    if (typeof detail === "string" && detail.includes("dont have a contributor profile")) return "Request contributor access above before adding or editing a submission. You can report an issue without contributor access.";
    if (error.response?.status === 422) return "Check the details, including coordinates and reference IDs, and try again.";
  }
  return apiErrorMessage(error);
};
