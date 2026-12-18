import { useEffect, useState } from "react";
import { apiErrorMessage } from "../common/api";
import { getTrip } from "../common/transit";
import { getAdminTrip } from "../common/adminActivity";
import type { AdminTripDetail } from "../interfaces/adminActivity";
import type { StoredTrip } from "../interfaces/transit";

type DetailState = { id: string; scope: "user" | "admin"; trip?: StoredTrip | AdminTripDetail; error?: string };

// Fetch only the opened trip. Key the result so a previous itinerary never
// appears while another trip is loading, and cancel requests on navigation.
export const useSavedTrip = (id: string | null, scope: "user" | "admin" = "user") => {
  const [state, setState] = useState<DetailState | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const load = async () => {
      setState(null);
      try {
        const trip = await (scope === "admin" ? getAdminTrip(id, controller.signal) : getTrip(id, controller.signal));
        if (!controller.signal.aborted) setState({ id, scope, trip });
      } catch (error) {
        if (!controller.signal.aborted) setState({ id, scope, error: apiErrorMessage(error) });
      }
    };
    void load();
    return () => controller.abort();
  }, [id, scope, revision]);

  const current = state?.id === id && state?.scope === scope ? state : null;
  return {
    trip: current?.trip,
    loading: Boolean(id) && !current,
    error: current?.error ?? null,
    retry: () => { setState(null); setRevision((value) => value + 1); },
  };
};
