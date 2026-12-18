import { Check } from "lucide-react";

export type Feedback = { target: "access" | "submission"; kind: "success" | "error"; message: string; reference?: string; referenceLabel?: string };

const SubmissionFeedback = ({ feedback }: { feedback: Feedback | null }) => feedback && <div role={feedback.kind === "error" ? "alert" : "status"} className={`rounded-xl p-4 text-xs leading-relaxed ${feedback.kind === "error" ? "bg-error-bg text-error-text" : "bg-success-bg text-success-text"}`}>
  <p className="flex items-start gap-2">{feedback.kind === "success" && <Check size={16} className="mt-0.5 shrink-0" aria-hidden="true" />}<span>{feedback.message}</span></p>
  {feedback.reference && <label className="mt-3 block text-[10px] font-medium">{feedback.referenceLabel ?? "Keep this submission reference"}<input readOnly value={feedback.reference} onFocus={(event) => event.currentTarget.select()} className="mt-1 block min-h-9 w-full rounded-lg border border-current/15 bg-surface/60 px-2 font-mono text-[11px]" /></label>}
</div>;

export default SubmissionFeedback;
