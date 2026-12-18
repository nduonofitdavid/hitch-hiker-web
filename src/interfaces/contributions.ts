export type ContributionTarget = "stop" | "route" | "place";
export type ContributorStatus = "active" | "pending" | "not-registered";
export type ContributorAccess = { status: ContributorStatus | "checking" } | { status: "error"; message: string };

export interface ContributorProfile {
  id: string;
  user_id: string;
  is_enabled: boolean;
}

export interface StopProposal {
  name: string;
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

export interface PlaceProposal extends StopProposal {
  description: string;
  place_type: string | null;
}

export interface RouteProposal {
  start: string;
  end: string;
  time: number;
  price: number;
  transport_mode: string[];
}

export interface TransportMode {
  id: string;
  name: string;
}

export interface SubmissionReceipt {
  id: string;
  place_id?: string;
  record_id?: string;
}
