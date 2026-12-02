import { api, authorization } from "./api";
import type { ContributionTarget } from "../interfaces/contributions";
import type { AdminContributor, AdminContribution, AdminReport, ContributionReviewStatus, ModerationPage, ReportStatus } from "../interfaces/adminModeration";

const getList = async <T>(path: string, params: object, signal?: AbortSignal): Promise<T[]> => {
  const { data } = await api.get<T[]>(path, { params, headers: authorization(), signal });
  if (!Array.isArray(data)) throw new Error("We couldn’t read this review list. Please try again.");
  return data;
};

export const listAdminContributors = (options: ModerationPage & { is_enabled?: boolean }, signal?: AbortSignal) => getList<AdminContributor>("/admin/contributors", options, signal);

export const setContributorActivation = async (id: string, isEnabled: boolean, signal?: AbortSignal) => {
  const { data } = await api.put<AdminContributor>(`/admin/contributors/${encodeURIComponent(id)}/activation`, { is_enabled: isEnabled }, { headers: authorization(), signal });
  return data;
};

export const listAdminContributions = (options: ModerationPage & { contribution_status?: ContributionReviewStatus; contributor_id?: string }, signal?: AbortSignal) => getList<AdminContribution>("/admin/contributions", options, signal);

export const reviewAdminContribution = async (id: string, accept: boolean, signal?: AbortSignal) => {
  const { data } = await api.post<AdminContribution>(`/admin/contributions/${encodeURIComponent(id)}/review`, { accept }, { headers: authorization(), signal });
  return data;
};

export const listAdminReports = (type: ContributionTarget, options: ModerationPage & { flag_status?: ReportStatus }, signal?: AbortSignal) => getList<AdminReport>(`/admin/flags/${type}`, options, signal);

export const resolveAdminReport = async (type: ContributionTarget, id: string, accept: boolean, signal?: AbortSignal) => {
  const { data } = await api.post<AdminReport>(`/admin/flags/${type}/${encodeURIComponent(id)}/resolve`, { accept }, { headers: authorization(), signal });
  return data;
};
