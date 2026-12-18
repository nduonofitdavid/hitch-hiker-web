import { useEffect, useState } from "react";
import { apiErrorMessage } from "../common/api";
import { searchAdminStops } from "../common/adminCatalogue";
import type { AdminStop } from "../interfaces/adminCatalogue";

type Result = { key: string; stops: AdminStop[]; error?: string };

export const useAdminStopSearch = (query: string, isActive: boolean, enabled: boolean) => {
  const term = query.trim();
  const key = JSON.stringify([term, isActive]);
  const [result, setResult] = useState<Result | null>(null);
  const [revision, setRevision] = useState(0);
  const canSearch = enabled && term.length >= 2;

  useEffect(() => {
    if (!canSearch) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const stops = await searchAdminStops(term, isActive, controller.signal);
        if (!controller.signal.aborted) setResult({ key, stops });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ key, stops: [], error: apiErrorMessage(error) });
      }
    }, 500);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term, key, isActive, canSearch, revision]);

  const current = canSearch && result?.key === key ? result : null;
  return {
    stops: current?.stops.slice(0, 10) ?? [],
    hasMore: (current?.stops.length ?? 0) > 10,
    loading: canSearch && !current,
    error: current?.error,
    retry: () => { setResult(null); setRevision((value) => value + 1); },
  };
};
