import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import StopSearchField from "./stopSearchField";
import { apiErrorMessage } from "../../common/api";
import { saveWalkingSegment } from "../../common/adminWalking";
import { parseWalkingGeometry } from "../../common/walking";
import type { WalkingSegment } from "../../interfaces/walking";

const inputClass = "mt-2 block min-h-11 w-full rounded-lg border border-divider bg-page px-3 text-sm text-main-text";

const WalkingSegmentForm = ({ segment, onSaved, onCancel }: { segment?: WalkingSegment; onSaved: () => void; onCancel: () => void }) => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  useEffect(() => () => requestRef.current?.abort(), []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busyRef.current) return;
    const form = new FormData(event.currentTarget);
    setError("");
    const controller = new AbortController();
    requestRef.current = controller;
    try {
      const from = String(form.get("from_stop_id")).trim();
      const to = String(form.get("to_stop_id")).trim();
      if (!from || !to) throw new Error("Select both stops from the search results.");
      if (from.toLowerCase() === to.toLowerCase()) throw new Error("Choose two different physical stops.");
      const time = Number(form.get("time"));
      if (!Number.isFinite(time) || time <= 0 || time >= 1e308) throw new Error("Enter a positive walking time in minutes.");
      const geometry = parseWalkingGeometry(String(form.get("geometry")));
      busyRef.current = true;
      setPending(true);
      await saveWalkingSegment({ from_stop_id: from, to_stop_id: to, time, geometry, is_active: form.has("is_active") }, segment?.id, controller.signal);
      if (!controller.signal.aborted) onSaved();
    } catch (error) {
      if (!controller.signal.aborted) setError(apiErrorMessage(error));
    } finally {
      busyRef.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  };

  return <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border border-divider bg-surface p-5" aria-label={segment ? "Edit walking transfer" : "Create walking transfer"}>
    <h2 className="text-lg font-semibold">{segment ? "Edit walking transfer" : "Create walking transfer"}</h2>
    <p className="text-xs leading-6 text-secondary-text">Publish only a path you have reviewed. It runs from the alighting stop to the next pickup stop in one direction. A reverse path needs its own record. Walking is free; any onward ride charges its own fare.</p>
    <fieldset disabled={pending} className="space-y-4 disabled:opacity-60">
      <div className="grid gap-4 tablet:grid-cols-2"><StopSearchField label="From stop" name="from_stop_id" defaultValue={segment?.from_stop_id} disabled={pending} /><StopSearchField label="To stop" name="to_stop_id" defaultValue={segment?.to_stop_id} disabled={pending} /></div>
      <label className="block text-xs font-medium text-secondary-text">Walking time (minutes)<input name="time" type="number" required min="0" max="1e308" step="any" defaultValue={segment?.time ?? ""} className={inputClass} /></label>
      <label className="block text-xs font-medium text-secondary-text">Reviewed path · [longitude, latitude]<textarea name="geometry" required rows={7} spellCheck={false} defaultValue={segment ? JSON.stringify(segment.geometry, null, 2) : ""} placeholder="Paste the surveyed path as a JSON array of coordinate pairs" aria-describedby="walking-geometry-help" className={`${inputClass} py-3 font-mono text-xs`} /></label>
      <p id="walking-geometry-help" className="text-xs leading-6 text-secondary-text">Use 2–10,000 [longitude, latitude] points in travel order. The first and last points must be within 20 metres of their physical stops. Both stops must be active and in the same city and country. The server validates these requirements.</p>
      <label className="flex min-h-11 items-center gap-3 text-sm"><input name="is_active" type="checkbox" defaultChecked={segment?.is_active ?? false} className="size-4 accent-primary" />Publish as active</label>
    </fieldset>
    {error && <p role="alert" className="rounded-lg bg-error-bg p-3 text-xs leading-6 text-error-text">{error}</p>}
    <div className="flex flex-wrap gap-3"><button type="submit" disabled={pending} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-white disabled:opacity-50">{pending && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}{pending ? "Saving…" : "Save reviewed transfer"}</button><button type="button" disabled={pending} onClick={onCancel} className="min-h-11 rounded-lg border border-divider px-4 text-sm disabled:opacity-50">Cancel</button></div>
  </form>;
};

export default WalkingSegmentForm;
