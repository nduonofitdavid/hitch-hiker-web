import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import axios from "axios";
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ClipboardCheck, Flag, LoaderCircle, ShieldCheck, UserCheck, X } from "lucide-react";
import { useSearchParams } from "react-router";
import { apiErrorMessage } from "../../common/api";
import { listAdminContributors, listAdminContributions, listAdminReports, resolveAdminReport, reviewAdminContribution, setContributorActivation } from "../../common/adminModeration";
import { formatDuration, formatFare } from "../../common/format";
import type { AdminContribution, AdminContributor, AdminReport, ContributionReviewStatus, ReportStatus } from "../../interfaces/adminModeration";
import type { ContributionTarget } from "../../interfaces/contributions";
import RequestState from "../../components/requestState";

const PAGE_SIZE = 20;
const inputClass = "mt-1.5 block min-h-11 w-full rounded-lg border border-divider bg-page px-3 text-sm text-main-text";
const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-divider px-3 text-xs font-semibold text-secondary-text transition-colors hover:bg-page disabled:cursor-default disabled:opacity-40";
const dateLabel = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
};

const Reference = ({ label, value }: { label: string; value: string | null | undefined }) => <div className="min-w-0"><dt className="text-[11px] text-secondary-text">{label}</dt><dd className="mt-1 break-all font-mono text-[11px] leading-relaxed">{value || "Not recorded"}</dd></div>;

const Status = ({ children, pending = false, negative = false }: { children: ReactNode; pending?: boolean; negative?: boolean }) => <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${negative ? "bg-error-bg text-error-text" : pending ? "bg-selected-item text-primary" : "bg-success-bg text-success-text"}`}>{children}</span>;

type FeedbackValue = { message: string; error?: boolean } | null;
const Feedback = ({ value }: { value: FeedbackValue }) => value && <p className={`mb-4 rounded-xl border px-4 py-3 text-sm leading-relaxed ${value.error ? "border-error-border bg-error-bg text-error-text" : "border-divider bg-selected-item text-primary"}`} role={value.error ? "alert" : "status"}>{value.message}</p>;

const Pagination = ({ page, hasNext, loading, error, onChange }: { page: number; hasNext: boolean; loading: boolean; error: string | null; onChange: (page: number) => void }) => <nav className="mt-4 flex items-center justify-between gap-3 border-t border-divider pt-4 text-xs" aria-label="Review list pages"><button type="button" className={secondaryButton} disabled={loading || page === 0} onClick={() => onChange(page - 1)}><ChevronLeft size={15} aria-hidden="true" />Previous</button><span className="text-secondary-text" aria-live="polite">Page {page + 1}</span><button type="button" className={secondaryButton} disabled={loading || Boolean(error) || !hasNext} onClick={() => onChange(page + 1)}>Next<ChevronRight size={15} aria-hidden="true" /></button></nav>;

const useReviewList = <T,>(load: (offset: number, signal: AbortSignal) => Promise<T[]>) => {
  const [rows, setRows] = useState<T[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const refresh = () => { setLoading(true); setRevision((value) => value + 1); };

  useEffect(() => {
    const controller = new AbortController();
    const fetchRows = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await load(page * PAGE_SIZE, controller.signal);
        if (controller.signal.aborted) return;
        if (!result.length && page > 0) { setPage((value) => value - 1); return; }
        setRows(result.slice(0, PAGE_SIZE));
        setHasNext(result.length > PAGE_SIZE);
      } catch (error) {
        if (!controller.signal.aborted) setError(apiErrorMessage(error));
      } finally { if (!controller.signal.aborted) setLoading(false); }
    };
    void fetchRows();
    return () => controller.abort();
  }, [load, page, revision]);

  return { rows, page, hasNext, loading, error, setPage: (nextPage: number) => { setLoading(true); setPage(nextPage); }, refresh };
};

type DecisionProps = {
  positiveLabel: string;
  negativeLabel?: string;
  confirmation: (accept: boolean) => string;
  decide: (accept: boolean, signal: AbortSignal) => Promise<unknown>;
  onResult: (result: FeedbackValue) => void;
  onRefresh: () => void;
  successMessage: (accept: boolean) => string;
  destructive?: boolean;
};

const Decision = ({ positiveLabel, negativeLabel, confirmation, decide, onResult, onRefresh, successMessage, destructive = false }: DecisionProps) => {
  const [choice, setChoice] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  const submit = async () => {
    if (choice === null || pending) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError(null);
    try {
      await decide(choice, controller.signal);
      if (controller.signal.aborted) return;
      onResult({ message: successMessage(choice) });
      setChoice(null);
      onRefresh();
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = apiErrorMessage(error);
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        onResult({ message: `${message}${/[.!?]$/.test(message) ? "" : "."} The list has been refreshed.`, error: true });
        onRefresh();
      } else setError(message);
    } finally { if (!controller.signal.aborted) setPending(false); }
  };

  return <div className="border-t border-divider p-4 tablet:px-5">
    {choice === null ? <div className="flex flex-wrap gap-2"><button type="button" className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold ${destructive ? "border border-error-border bg-error-bg text-error-text" : "bg-action text-white hover:bg-action-hover"}`} onClick={() => { setChoice(true); setError(null); }}><Check size={15} aria-hidden="true" />{positiveLabel}</button>{negativeLabel && <button type="button" className={secondaryButton} onClick={() => { setChoice(false); setError(null); }}><X size={15} aria-hidden="true" />{negativeLabel}</button>}</div> : <div className="rounded-xl border border-divider bg-page p-4"><p className="text-sm leading-relaxed">{confirmation(choice)}</p><div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={pending} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold disabled:opacity-50 ${choice && destructive ? "border border-error-border bg-error-bg text-error-text" : "bg-action text-white hover:bg-action-hover"}`} onClick={() => void submit()}>{pending && <LoaderCircle size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}{pending ? "Saving…" : choice ? positiveLabel : negativeLabel}</button><button type="button" className={secondaryButton} disabled={pending} onClick={() => { setChoice(null); setError(null); }}>Cancel</button></div></div>}
    {error && <p className="mt-3 text-sm leading-relaxed text-error-text" role="alert">{error}</p>}
  </div>;
};

const ContributorsPanel = () => {
  const [filter, setFilter] = useState("pending");
  const [feedback, setFeedback] = useState<FeedbackValue>(null);
  const load = useCallback((offset: number, signal: AbortSignal) => listAdminContributors({ offset, limit: PAGE_SIZE + 1, is_enabled: filter === "all" ? undefined : filter === "enabled" }, signal), [filter]);
  const list = useReviewList<AdminContributor>(load);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilter(String(new FormData(event.currentTarget).get("activation")));
    list.setPage(0);
    list.refresh();
    setFeedback(null);
  };

  return <>
    <p className="mb-5 max-w-2xl text-sm leading-relaxed text-secondary-text">Activate contributor access after reviewing the account. An activation email is sent when access is enabled. Disabling access prevents new catalogue proposals.</p>
    <form className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-divider bg-surface p-4" onSubmit={apply}><label className="min-w-[180px] flex-1 text-xs font-medium text-secondary-text">Access status<select name="activation" defaultValue={filter} className={inputClass}><option value="pending">Awaiting activation / disabled</option><option value="enabled">Enabled</option><option value="all">All contributors</option></select></label><button type="submit" className={`${secondaryButton} min-h-11`}>Apply filter</button></form>
    <Feedback value={feedback} />
    <div aria-busy={list.loading}>
      <RequestState loading={list.loading} error={!list.loading ? list.error : null} empty={!list.loading && !list.error && !list.rows.length} title="No contributors in this view" description="Try a different access status." onRetry={list.refresh} />
      {!list.loading && !list.error && <div className="space-y-3">{list.rows.map((contributor) => <article key={contributor.id} className="overflow-hidden rounded-xl border border-divider bg-surface">
        <div className="p-4 tablet:p-5"><div className="flex items-start justify-between gap-4"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-selected-item text-primary"><UserCheck size={19} strokeWidth={1.6} aria-hidden="true" /></span><div><h2 className="text-sm font-semibold">Contributor profile</h2><p className="mt-1 text-[11px] text-secondary-text">Joined {dateLabel(contributor.date_joined)}</p></div></div><Status pending={!contributor.is_enabled}>{contributor.is_enabled ? "Enabled" : "Inactive"}</Status></div><dl className="mt-5 grid gap-4 tablet:grid-cols-2"><Reference label="Contributor ID" value={contributor.id} /><Reference label="Account ID" value={contributor.user_id} /></dl></div>
        <Decision positiveLabel={contributor.is_enabled ? "Disable access" : "Enable contributor"} destructive={contributor.is_enabled} confirmation={() => contributor.is_enabled ? "Disable this contributor’s access? They will no longer be able to submit catalogue additions or edits." : "Enable this contributor? They will be able to submit catalogue additions and edits for review and will receive an activation email."} decide={(_, signal) => setContributorActivation(contributor.id, !contributor.is_enabled, signal)} successMessage={() => contributor.is_enabled ? "Contributor access disabled." : "Contributor enabled."} onResult={setFeedback} onRefresh={list.refresh} />
      </article>)}</div>}
    </div>
    <p className="mt-4 text-[11px] leading-relaxed text-secondary-text">Profiles are identified by contributor and account IDs. Names and email addresses are not included in this API response.</p>
    <Pagination {...list} onChange={list.setPage} />
  </>;
};

const fieldNames: Record<string, string> = { name: "Name", latitude: "Latitude", longitude: "Longitude", description: "Description", city: "City ID", country: "Country ID", place_type: "Place type ID", start: "Starting stop ID", end: "Destination stop ID", time: "Travel time", price: "Estimated fare", transport_mode: "Transport mode IDs", reason: "Reason" };
const readableValue = (value: unknown, key?: string): string => {
  if (value === null || value === undefined || value === "") return "Not provided";
  if (Array.isArray(value)) return value.length ? value.map((item) => readableValue(item)).join(", ") : "None";
  if (typeof value === "object") return Object.entries(value).map(([name, item]) => `${fieldNames[name] || name.replaceAll("_", " ")}: ${readableValue(item, name)}`).join("; ");
  if (typeof value === "number" && key === "price") return formatFare(value);
  if (typeof value === "number" && key === "time") return formatDuration(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
};

const ProposalDetails = ({ record }: { record: AdminContribution }) => {
  const proposed = record.proposed_changes;
  const original = record.original_data;
  const keys = [...new Set([...Object.keys(original || {}), ...Object.keys(proposed || {})])];
  return <div className="border-t border-divider p-4 tablet:p-5">
    <dl className="mb-5 grid gap-4 tablet:grid-cols-2"><Reference label="Contribution ID" value={record.id} /><Reference label="Contributor ID" value={record.contributor_id} /><Reference label={`${record.target_type || "Target"} ID`} value={record.target_id} />{record.reviewed_at && <div><dt className="text-[11px] text-secondary-text">Reviewed</dt><dd className="mt-1 text-xs">{dateLabel(record.reviewed_at)}</dd></div>}</dl>
    {record.action_type === 3 && <p className="mb-4 rounded-lg border border-error-border bg-error-bg px-3 py-3 text-xs leading-relaxed text-error-text">Accepting this request archives the {record.target_type || "target"}.{record.target_type === "stop" && " Connected routes will also be archived."} The record remains in storage.</p>}
    {keys.length > 0 ? <div className="overflow-x-auto rounded-lg border border-divider"><table className="w-full min-w-[360px] table-fixed text-left text-xs"><thead className="border-b border-divider bg-page text-secondary-text"><tr><th className="w-[30%] px-3 py-3 font-medium">Field</th>{original && <th className="px-3 py-3 font-medium">Original</th>}<th className="px-3 py-3 font-medium">{original ? "Proposed" : "Submitted value"}</th></tr></thead><tbody className="divide-y divide-divider">{keys.map((key) => <tr key={key} className="align-top"><th className="px-3 py-3 font-medium break-words">{fieldNames[key] || key.replaceAll("_", " ")}</th>{original && <td className="px-3 py-3 leading-relaxed break-words text-secondary-text">{readableValue(original[key], key)}</td>}<td className={`px-3 py-3 leading-relaxed break-words ${original && JSON.stringify(original[key]) !== JSON.stringify(proposed?.[key]) ? "bg-selected-item/40 text-primary" : ""}`}>{readableValue(proposed?.[key], key)}</td></tr>)}</tbody></table></div> : <p className="rounded-lg bg-page p-3 text-xs leading-relaxed text-secondary-text">No structured proposal was recorded. Review the description and target reference before making a decision. Older submissions may need reconciliation on the server.</p>}
  </div>;
};

const ContributionsPanel = () => {
  const [filters, setFilters] = useState({ status: "1", contributor: "" });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackValue>(null);
  const load = useCallback((offset: number, signal: AbortSignal) => listAdminContributions({ offset, limit: PAGE_SIZE + 1, contribution_status: filters.status === "all" ? undefined : Number(filters.status) as ContributionReviewStatus, contributor_id: filters.contributor || undefined }, signal), [filters]);
  const list = useReviewList<AdminContribution>(load);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setFilters({ status: String(data.get("status")), contributor: String(data.get("contributor") ?? "").trim() });
    list.setPage(0);
    setExpanded(null);
    setFeedback(null);
  };

  return <>
    <p className="mb-5 max-w-2xl text-sm leading-relaxed text-secondary-text">Review proposed stops, routes, place edits, and removal requests. Contributors must have active access before their submissions can be accepted.</p>
    <form className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-divider bg-surface p-4" onSubmit={apply}><label className="min-w-[140px] flex-1 text-xs font-medium text-secondary-text">Review status<select name="status" defaultValue={filters.status} className={inputClass}><option value="1">Pending</option><option value="0">Accepted</option><option value="2">Rejected</option><option value="all">All submissions</option></select></label><label className="min-w-[210px] flex-[2] text-xs font-medium text-secondary-text">Contributor ID <span className="font-normal">(optional)</span><input name="contributor" defaultValue={filters.contributor} pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}" title="Enter a complete contributor UUID." placeholder="Filter by contributor UUID" className={inputClass} /></label><button type="submit" className={`${secondaryButton} min-h-11`}>Apply filters</button></form>
    <Feedback value={feedback} />
    <div aria-busy={list.loading}><RequestState loading={list.loading} error={!list.loading ? list.error : null} empty={!list.loading && !list.error && !list.rows.length} title="No submissions in this view" description="Try another review status or contributor ID." onRetry={list.refresh} />
      {!list.loading && !list.error && <div className="space-y-3">{list.rows.map((record) => {
        const open = expanded === record.id;
        const action = record.action_type === 3 ? "Removal request" : record.action_type === 2 ? "Place edit" : `New ${record.target_type || "catalogue record"}`;
        const isDeletion = record.action_type === 3;
        return <article key={record.id} className="overflow-hidden rounded-xl border border-divider bg-surface"><button type="button" className="w-full p-4 text-left hover:bg-page/50 tablet:p-5" aria-expanded={open} aria-controls={`proposal-${record.id}`} onClick={() => setExpanded(open ? null : record.id)}><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-selected-item text-primary"><ClipboardCheck size={19} strokeWidth={1.6} aria-hidden="true" /></span><div className="min-w-0"><h2 className="text-sm font-semibold capitalize">{action}</h2><p className="mt-1 text-[11px] text-secondary-text">Submitted {dateLabel(record.submitted_at)}</p></div></div><Status pending={record.contribution_status === 1} negative={record.contribution_status === 2}>{record.contribution_status === 1 ? "Pending" : record.contribution_status === 0 ? "Accepted" : "Rejected"}</Status></div><p className={`mt-4 text-sm leading-relaxed text-secondary-text ${open ? "" : "line-clamp-2"}`}>{record.description}</p><span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary">{open ? "Hide details" : "Review details"}{open ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}</span></button>{open && <div id={`proposal-${record.id}`}><ProposalDetails record={record} />{record.contribution_status === 1 && <Decision positiveLabel={isDeletion ? "Accept & archive" : "Accept submission"} negativeLabel="Reject submission" destructive={isDeletion} confirmation={(accept) => accept ? isDeletion ? `Archive this ${record.target_type || "target"} and accept its removal request?${record.target_type === "stop" ? " Connected routes will also be archived." : ""}` : "Accept this submission and publish the proposed catalogue changes? The server will verify the proposal and contributor access again." : "Reject this submission? Its proposed changes will not be published."} decide={(accept, signal) => reviewAdminContribution(record.id, accept, signal)} successMessage={(accept) => accept ? isDeletion ? "Removal request accepted and target archived." : "Submission accepted." : "Submission rejected."} onResult={setFeedback} onRefresh={list.refresh} />}</div>}</article>;
      })}</div>}
    </div>
    <Pagination {...list} onChange={(page) => { list.setPage(page); setExpanded(null); }} />
  </>;
};

const ReportsPanel = () => {
  const [filters, setFilters] = useState({ type: "stop" as ContributionTarget, status: "0" });
  const [feedback, setFeedback] = useState<FeedbackValue>(null);
  const load = useCallback((offset: number, signal: AbortSignal) => listAdminReports(filters.type, { offset, limit: PAGE_SIZE + 1, flag_status: filters.status === "all" ? undefined : Number(filters.status) as ReportStatus }, signal), [filters]);
  const list = useReviewList<AdminReport>(load);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setFilters({ type: String(data.get("type")) as ContributionTarget, status: String(data.get("status")) });
    list.setPage(0);
    setFeedback(null);
  };

  return <>
    <p className="mb-5 max-w-2xl text-sm leading-relaxed text-secondary-text">Investigate reported stops, routes, and places. Resolving a valid report archives the target; dismissing a report keeps the target unchanged.</p>
    <form className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-divider bg-surface p-4" onSubmit={apply}><label className="min-w-[140px] flex-1 text-xs font-medium text-secondary-text">Reported record<select name="type" defaultValue={filters.type} className={inputClass}><option value="stop">Stops</option><option value="route">Routes</option><option value="place">Places</option></select></label><label className="min-w-[140px] flex-1 text-xs font-medium text-secondary-text">Report status<select name="status" defaultValue={filters.status} className={inputClass}><option value="0">Pending</option><option value="1">Resolved</option><option value="all">All reports</option></select></label><button type="submit" className={`${secondaryButton} min-h-11`}>Apply filters</button></form>
    <Feedback value={feedback} />
    <div aria-busy={list.loading}><RequestState loading={list.loading} error={!list.loading ? list.error : null} empty={!list.loading && !list.error && !list.rows.length} title="No reports in this view" description="Try a different record type or report status." onRetry={list.refresh} />
      {!list.loading && !list.error && <div className="space-y-3">{list.rows.map((report) => <article key={report.id} className="overflow-hidden rounded-xl border border-divider bg-surface"><div className="p-4 tablet:p-5"><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-selected-item text-primary"><Flag size={18} strokeWidth={1.6} aria-hidden="true" /></span><div><h2 className="text-sm font-semibold capitalize">{filters.type} report</h2><p className="mt-1 text-[11px] text-secondary-text">Reported {dateLabel(report.date_flagged)}</p></div></div><Status pending={report.status === 0}>{report.status === 0 ? "Pending" : "Resolved"}</Status></div><p className="mt-4 text-sm leading-relaxed">{report.reason}</p><dl className="mt-5 grid gap-4 tablet:grid-cols-2"><Reference label={`${filters.type} ID`} value={report[`${filters.type}_id`]} /><Reference label="Reported by account ID" value={report.flagged_by} /><Reference label="Report ID" value={report.id} /></dl>{report.status === 0 && <p className="mt-4 rounded-lg bg-page p-3 text-xs leading-relaxed text-secondary-text">Archiving removes this {filters.type} from the active catalogue.{filters.type === "stop" && " All routes connected to this stop are also archived."} Dismiss the report if the record should remain active.</p>}</div>{report.status === 0 && <Decision positiveLabel="Archive target & resolve" negativeLabel="Dismiss report" destructive confirmation={(accept) => accept ? `Archive this ${filters.type} and resolve the report?${filters.type === "stop" ? " All routes connected to this stop will also be archived." : ""} This changes the active catalogue.` : "Dismiss this report and mark it resolved? The target will remain unchanged."} decide={(accept, signal) => resolveAdminReport(filters.type, report.id, accept, signal)} successMessage={(accept) => accept ? `Report resolved and ${filters.type} archived.` : "Report dismissed. The target was not changed."} onResult={setFeedback} onRefresh={list.refresh} />}</article>)}</div>}
    </div>
    <Pagination {...list} onChange={list.setPage} />
  </>;
};

const reviewTabs = [{ id: "contributors", label: "Contributors", icon: UserCheck }, { id: "contributions", label: "Contributions", icon: ClipboardCheck }, { id: "reports", label: "Reports", icon: Flag }] as const;

const AdminModeration = () => {
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get("tab");
  const activeTab = reviewTabs.some((tab) => tab.id === requestedTab) ? requestedTab : "contributors";

  return <section className="mx-auto w-full max-w-[1280px]" aria-labelledby="reviews-title"><header className="mb-7"><span className="eyebrow"><ShieldCheck size={13} aria-hidden="true" />Moderation</span><h1 id="reviews-title" className="mt-3 text-3xl font-semibold tracking-[-0.045em] tablet:text-4xl">Review centre</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-secondary-text">Keep the transport catalogue useful, accurate, and ready for the next journey.</p></header><div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-divider bg-surface p-1" role="group" aria-label="Review category">{reviewTabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={activeTab === id} className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${activeTab === id ? "bg-selected-item text-primary" : "text-secondary-text hover:bg-page"}`} onClick={() => setParams({ tab: id })}><Icon size={16} strokeWidth={1.7} aria-hidden="true" />{label}</button>)}</div>{activeTab === "contributors" ? <ContributorsPanel /> : activeTab === "contributions" ? <ContributionsPanel /> : <ReportsPanel />}</section>;
};

export default AdminModeration;
