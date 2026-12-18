import { ArrowRight, Check, ChevronDown, CircleHelp, HandHelping, LoaderCircle, RefreshCw } from "lucide-react";
import type { ContributorAccess } from "../../interfaces/contributions";
import SubmissionFeedback from "./submissionFeedback";
import type { Feedback } from "./submissionFeedback";

type Props = {
  access: ContributorAccess;
  pending: "access" | "submission" | null;
  feedback: Feedback | null;
  onRequest: () => void;
  onRetry: () => void;
};

const ContributorAccessPanel = ({ access, pending, feedback, onRequest, onRetry }: Props) => <>
  <div className="rounded-2xl border border-accent-teal/20 bg-accent-teal-soft/70 p-5">
    <HandHelping size={25} strokeWidth={1.6} className="text-accent-teal" aria-hidden="true" />
    <h2 className="mt-3 text-base font-semibold">{access.status === "active" ? "You’re a contributor" : access.status === "pending" ? "Your request is pending" : access.status === "checking" ? "Checking your access" : access.status === "error" ? "Let’s check your access" : "Become a contributor"}</h2>
    <p className="mt-2 text-xs leading-relaxed text-secondary-text">{access.status === "active" ? "Your contributor profile is active. You can suggest new stops, routes and places, and manage your submissions." : access.status === "pending" ? "An administrator needs to activate your contributor profile before you can add or edit submissions." : access.status === "checking" ? "We’re checking whether you already have a contributor profile." : access.status === "error" ? access.message : "Request access once. After an administrator activates your profile, you can suggest new stops, routes and places."}</p>
    {access.status === "checking" && <p role="status" className="mt-4 flex items-center gap-2 text-xs text-secondary-text"><LoaderCircle size={15} className="animate-spin" aria-hidden="true" />Checking contributor status…</p>}
    {access.status === "active" && <p role="status" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-success-bg px-3 py-2 text-xs font-medium text-success-text"><Check size={15} aria-hidden="true" />Contributor access active</p>}
    {access.status === "not-registered" && <button type="button" disabled={Boolean(pending)} onClick={onRequest} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/25 bg-surface px-3 text-xs font-semibold text-primary hover:bg-page disabled:opacity-50">{pending === "access" ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}{pending === "access" ? "Requesting access…" : "Request contributor access"}</button>}
    {(access.status === "pending" || access.status === "error") && <button type="button" disabled={Boolean(pending)} onClick={onRetry} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/25 bg-surface px-3 text-xs font-semibold text-primary hover:bg-page disabled:opacity-50"><RefreshCw size={15} aria-hidden="true" />{access.status === "pending" ? "Check again" : "Try again"}</button>}
    <div className="mt-4"><SubmissionFeedback feedback={feedback?.target === "access" ? feedback : null} /></div>
    <p className="mt-3 text-[10px] leading-relaxed text-secondary-text">Everyone can report an issue, with or without contributor access.</p>
  </div>
  <details className="mt-3 rounded-xl border border-divider bg-surface p-4 text-xs">
    <summary className="flex cursor-pointer list-none items-center gap-2 font-medium"><CircleHelp size={15} className="text-primary" aria-hidden="true" />What happens next?<ChevronDown size={14} className="ml-auto text-secondary-text" aria-hidden="true" /></summary>
    <p className="mt-3 leading-relaxed text-secondary-text">New entries, edits and removal requests go to an administrator for review. Keep the reference shown after submitting. Your suggestions become visible when approved.</p>
  </details>
</>;

export default ContributorAccessPanel;
