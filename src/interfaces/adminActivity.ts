import type { StoredTrip, TripSummary } from "./transit";

export type AdminAction = 0 | 1 | 2 | 3;

export interface AdminRecord {
  id: string;
  action: AdminAction;
  performed_by: string;
  performed_at: string;
  message: string;
}

export interface AdminTrip extends TripSummary {
  user_id: string;
  country: string | null;
  city: string | null;
  optimize_by: 0 | 1 | null;
}

export interface AdminTripDetail extends AdminTrip, StoredTrip {}

export interface AuditFilters {
  action?: AdminAction;
  performedBy?: string;
}

export interface AdminTripFilters {
  tripId?: string;
  userId?: string;
}

export interface AdminActivityPagination {
  offset: number;
  limit: number;
}
