import type { ContributionTarget } from "./contributions";

export type ContributionReviewStatus = 0 | 1 | 2;
export type ReportStatus = 0 | 1;

export interface AdminContributor {
  id: string;
  user_id: string;
  is_enabled: boolean;
  date_joined: string;
  approved_by: string | null;
}

export interface AdminContribution {
  id: string;
  contributor_id: string;
  action_type: 0 | 2 | 3;
  contribution_status: ContributionReviewStatus;
  description: string;
  reviewed_by: string | null;
  target_type: ContributionTarget | null;
  target_id: string | null;
  proposed_changes: Record<string, unknown> | null;
  original_data: Record<string, unknown> | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface AdminReport {
  id: string;
  flagged_by: string;
  reason: string;
  stop_id?: string;
  route_id?: string;
  place_id?: string;
  status: ReportStatus;
  date_flagged: string;
}

export interface ModerationPage {
  offset: number;
  limit: number;
}
