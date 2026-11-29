import { createContext } from "react";
import type { City, Place, PlaceType, TransitStop } from "../interfaces/transit";

export interface CatalogueState {
  city: City | null;
  stops: TransitStop[];
  places: Place[];
  placeTypes: PlaceType[];
  loading: boolean;
  error: string | null;
  loadingMore: boolean;
  hasMoreStops: boolean;
  hasMorePlaces: boolean;
  loadMoreStops: () => Promise<void>;
  loadMorePlaces: () => Promise<void>;
  retry: () => void;
}

export const catalogueContext = createContext<CatalogueState | null>(null);
