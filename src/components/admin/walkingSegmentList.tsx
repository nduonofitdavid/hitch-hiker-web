import { formatDuration } from "../../common/format";
import type { WalkingSegment } from "../../interfaces/walking";
import RecordReference from "./recordReference";

const WalkingSegmentList = ({ segments, pendingId, onEdit, onActivity }: {
  segments: WalkingSegment[]; pendingId: string | null;
  onEdit: (segment: WalkingSegment) => void; onActivity: (segment: WalkingSegment) => void;
}) => <ul className="divide-y divide-divider">{segments.map((segment) => <li key={segment.id} className="p-5">
  <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-semibold">{formatDuration(segment.time)} · No fare · One direction</h2><span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${segment.is_active ? "bg-success-bg text-success-text" : "bg-page text-secondary-text"}`}>{segment.is_active ? "Active" : "Inactive"}</span></div>
  <RecordReference label="From stop" value={segment.from_stop_id} /><RecordReference label="To stop" value={segment.to_stop_id} /><RecordReference label="Transfer" value={segment.id} />
  <p className="mt-2 text-xs text-secondary-text">{segment.geometry.length} path points</p>
  <div className="mt-3 flex gap-3"><button type="button" disabled={Boolean(pendingId)} onClick={() => onEdit(segment)} className="min-h-11 rounded-lg border border-divider px-4 text-xs font-medium text-primary disabled:opacity-50">Edit path</button><button type="button" disabled={Boolean(pendingId)} onClick={() => onActivity(segment)} className="min-h-11 rounded-lg border border-divider px-4 text-xs font-medium disabled:opacity-50">{pendingId === segment.id ? "Saving…" : segment.is_active ? "Withdraw" : "Activate reviewed path"}</button></div>
</li>)}</ul>;

export default WalkingSegmentList;
