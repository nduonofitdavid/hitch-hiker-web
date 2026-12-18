import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { apiErrorMessage } from "../../common/api";
import { listWalkingSegments, setWalkingSegmentActivity } from "../../common/adminWalking";
import type { WalkingSegment } from "../../interfaces/walking";
import RequestState from "../../components/requestState";
import WalkingSegmentForm from "../../components/admin/walkingSegmentForm";
import WalkingSegmentList from "../../components/admin/walkingSegmentList";

const PAGE_SIZE = 20;

const AdminWalkingSegments = () => {
  const [segments, setSegments] = useState<WalkingSegment[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState<{ segment?: WalkingSegment } | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const busyRef = useRef(false);
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setLoading(true); setError(null);
      try {
        const result = await listWalkingSegments(page * PAGE_SIZE, controller.signal);
        if (controller.signal.aborted) return;
        if (!result.length && page > 0) { setPage((value) => value - 1); return; }
        setSegments(result.slice(0, PAGE_SIZE));
        setHasNext(result.length > PAGE_SIZE);
      } catch (error) {
        if (!controller.signal.aborted) setError(apiErrorMessage(error));
      } finally { if (!controller.signal.aborted) setLoading(false); }
    };
    void load();
    return () => controller.abort();
  }, [page, revision]);

  const changeActivity = async (segment: WalkingSegment) => {
    if (busyRef.current) return;
    const prompt = segment.is_active ? "Withdraw this walking transfer from future journey planning? Existing saved journeys remain available." : "Activate this reviewed path in its recorded direction? Confirm the physical path is verified and its stops are active.";
    if (!window.confirm(prompt)) return;
    busyRef.current = true;
    const controller = new AbortController();
    requestRef.current = controller;
    setPendingId(segment.id); setActionError(""); setMessage("");
    try {
      await setWalkingSegmentActivity(segment.id, !segment.is_active, controller.signal);
      if (!controller.signal.aborted) {
        setMessage(segment.is_active ? "Walking transfer withdrawn." : "Reviewed walking transfer activated.");
        setRevision((value) => value + 1);
      }
    } catch (error) {
      if (!controller.signal.aborted) setActionError(apiErrorMessage(error));
    } finally {
      busyRef.current = false;
      if (!controller.signal.aborted) setPendingId(null);
    }
  };

  return <section aria-labelledby="walking-transfers-title">
    <Link to="/admin/catalogue" className="inline-flex min-h-11 items-center text-xs font-medium text-primary">← Back to catalogue</Link>
    <header className="mt-3 flex flex-wrap items-start justify-between gap-4"><div><span className="eyebrow">Administration</span><h1 id="walking-transfers-title" className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Walking transfers</h1><p className="mt-3 max-w-xl text-sm leading-6 text-secondary-text">Manage reviewed pedestrian connections between physical boarding points. Creating a path does not create onward ride service.</p></div><button type="button" disabled={Boolean(pendingId) || Boolean(editor)} onClick={() => { setEditor({}); setMessage(""); setActionError(""); }} className="min-h-11 rounded-lg bg-action px-4 text-sm font-semibold text-white disabled:opacity-50">Add walking transfer</button></header>
    {message && <p role="status" className="mt-5 rounded-lg bg-success-bg p-4 text-sm text-success-text">{message}</p>}
    {actionError && <p role="alert" className="mt-5 rounded-lg bg-error-bg p-4 text-sm text-error-text">{actionError}</p>}
    {editor && <WalkingSegmentForm key={editor.segment?.id ?? "new"} segment={editor.segment} onCancel={() => setEditor(null)} onSaved={() => { setEditor(null); setMessage("Reviewed walking transfer saved."); setRevision((value) => value + 1); }} />}
    {!editor && <div className="mt-6 overflow-hidden rounded-xl border border-divider bg-surface" aria-busy={loading}>
      <div className="flex items-center justify-between gap-3 border-b border-divider px-5 py-3"><p className="text-xs text-secondary-text">Active and inactive transfers</p><button type="button" disabled={loading || Boolean(pendingId)} onClick={() => setRevision((value) => value + 1)} className="min-h-10 text-xs font-medium text-primary disabled:opacity-50">Refresh</button></div>
      <RequestState loading={loading} error={error} empty={!loading && !error && !segments.length} title="No walking transfers" description="Add a reviewed path between two physical stops." onRetry={() => setRevision((value) => value + 1)} />
      {!loading && !error && <WalkingSegmentList segments={segments} pendingId={pendingId} onEdit={(segment) => { setEditor({ segment }); setMessage(""); setActionError(""); }} onActivity={(segment) => void changeActivity(segment)} />}
      <nav aria-label="Walking transfer pages" className="flex items-center justify-between border-t border-divider px-5 py-3 text-xs"><button type="button" disabled={loading || Boolean(pendingId) || page === 0} onClick={() => setPage((value) => value - 1)} className="min-h-11 text-primary disabled:opacity-40">Previous</button><span aria-live="polite">Page {page + 1}</span><button type="button" disabled={loading || Boolean(error) || Boolean(pendingId) || !hasNext} onClick={() => setPage((value) => value + 1)} className="min-h-11 text-primary disabled:opacity-40">Next</button></nav>
    </div>}
  </section>;
};

export default AdminWalkingSegments;
