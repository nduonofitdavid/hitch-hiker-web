export type Coordinates = [number, number];

export interface City {
  id: string;
  name: string;
  country: string;
}

export interface TransitStop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  opposite: string | null;
  city: string;
  country: string;
}

export interface Place {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  description: string;
  place_type: string | null;
  city: string;
  country: string;
}

export interface PlaceType {
  id: string;
  name: string;
  description: string;
}

export interface Endpoint {
  kind: "stop" | "place" | "location";
  id?: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface MapSelection {
  kind: "stop" | "place";
  id: string;
}

export interface RouteBlock {
  route_position: number;
  start_node?: { id?: string | null; name: string; latitude: number; longitude: number } | null;
  stop_node?: { id?: string | null; name: string; latitude: number; longitude: number } | null;
  route?: { time: number; price: number; transport_modes: string[] | null } | null;
  route_geometry: Coordinates[];
  route_id?: string | null;
  walking_segment_id?: string | null;
  leg_type?: "ride" | "transfer_walk" | "access_walk" | "egress_walk";
  distance?: number | null;
  geometry_source: string;
}

export interface PlannedTrip {
  trip_id: string;
  route_count: number;
  route_blocks: RouteBlock[];
}

export interface TripSummary {
  id: string;
  trip_status: 0 | 1;
  carried_out_at: string;
  completed_at: string | null;
  price: number;
  time: number;
  distance: number;
  start_latitude: number;
  start_longitude: number;
  stop_latitude: number;
  stop_longitude: number;
  distance_estimated: boolean;
}

export interface StoredTrip extends TripSummary {
  itinerary: RouteBlock[];
}

export interface UserStats {
  no_of_trips: number;
  distance_covered: number;
  total_spent: number;
  total_time: number;
  average_time: number;
}
