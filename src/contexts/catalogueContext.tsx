import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { apiErrorMessage, listCities, listPlaces, listPlaceTypes, listStops } from "../common/transit";
import type { City, Place, PlaceType, TransitStop } from "../interfaces/transit";
import { catalogueContext } from "./catalogueState";

export const CatalogueProvider = ({ children }: { children: ReactNode }) => {
  const [city, setCity] = useState<City | null>(null);
  const [stops, setStops] = useState<TransitStop[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const [placeTypes, setPlaceTypes] = useState<PlaceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreStops, setHasMoreStops] = useState(false);
  const [hasMorePlaces, setHasMorePlaces] = useState(false);
  const [revision, setRevision] = useState(0);
  const requestRef = useRef<AbortController | null>(null);
  const moreInFlight = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    requestRef.current = controller;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const cities = await listCities(controller.signal);
        if (!cities[0]) throw new Error("Abuja’s transport catalogue isn’t available yet.");
        const nextCity = cities[0];
        const results = await Promise.allSettled([
          listStops(nextCity.id, 0, controller.signal),
          listPlaces(nextCity.id, 0, controller.signal),
          listPlaceTypes(controller.signal),
        ]);
        if (controller.signal.aborted) return;
        setCity(nextCity);
        if (results[0].status === "fulfilled") {
          setStops(results[0].value);
          setHasMoreStops(results[0].value.length === 100);
        }
        if (results[1].status === "fulfilled") {
          setPlaces(results[1].value);
          setHasMorePlaces(results[1].value.length === 100);
        }
        if (results[2].status === "fulfilled") setPlaceTypes(results[2].value);
        const failed = results.find((result) => result.status === "rejected");
        if (failed?.status === "rejected") setError(apiErrorMessage(failed.reason));
      } catch (error) {
        if (!controller.signal.aborted) setError(apiErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [revision]);

  const loadMore = async (kind: "stops" | "places") => {
    if (!city || moreInFlight.current || loading) return;
    moreInFlight.current = true;
    setLoadingMore(true);
    setError(null);
    const signal = requestRef.current?.signal;
    try {
      if (kind === "stops") {
        const next = await listStops(city.id, stops.length, signal);
        setStops((current) => [...current, ...next.filter((item) => !current.some((stop) => stop.id === item.id))]);
        setHasMoreStops(next.length === 100);
      } else {
        const next = await listPlaces(city.id, places.length, signal);
        setPlaces((current) => [...current, ...next.filter((item) => !current.some((place) => place.id === item.id))]);
        setHasMorePlaces(next.length === 100);
      }
    } catch (error) {
      if (!signal?.aborted) setError(apiErrorMessage(error));
    } finally {
      moreInFlight.current = false;
      if (!signal?.aborted) setLoadingMore(false);
    }
  };

  return <catalogueContext.Provider value={{ city, stops, places, placeTypes, loading, error, loadingMore, hasMoreStops, hasMorePlaces, loadMoreStops: () => loadMore("stops"), loadMorePlaces: () => loadMore("places"), retry: () => setRevision((current) => current + 1) }}>{children}</catalogueContext.Provider>;
};
