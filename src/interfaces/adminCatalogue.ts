import type { Place, PlaceType, TransitStop, City } from "./transit";
import type { PlaceProposal, RouteProposal, StopProposal, TransportMode } from "./contributions";

export type CatalogueTab = "stops" | "routes" | "places" | "lookups";
export type LookupKind = "countries" | "cities" | "modes" | "types";
export interface NamedLookup { id: string; name: string }
export interface AdminStop extends TransitStop { is_active: boolean }
export interface AdminPlace extends Place { is_active: boolean }
export interface AdminRoute {
  id: string;
  start: string;
  end: string;
  time: number;
  price: number;
  is_active: boolean;
  transport_modes: TransportMode[];
}
export type CatalogueItem = AdminStop | AdminPlace | AdminRoute;
export type LookupItem = NamedLookup | City | PlaceType;
export interface CatalogueLookups {
  countries: NamedLookup[];
  cities: City[];
  modes: TransportMode[];
  types: PlaceType[];
}
export type AdminPlaceInput = PlaceProposal & { is_active: boolean };
export type AdminStopInput = StopProposal;
export type AdminRouteInput = RouteProposal;
export interface LookupInput { name: string; country?: string; description?: string }
