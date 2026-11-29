import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { apiErrorMessage } from "../common/api";
import useAuth from "../hooks/useAuth";

const FullNameForm = ({ onClose }: { onClose: () => void }) => {
  const { addFullName } = useAuth();
  const nameId = useId();
  const requestRef = useRef<AbortController | null>(null);
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => requestRef.current?.abort(), []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!name.trim()) {
      setError("Enter your full name.");
      return;
    }
    const controller = new AbortController();
    requestRef.current = controller;
    setIsSubmitting(true);
    setError("");
    try {
      await addFullName(name.trim(), controller.signal);
      if (!controller.signal.aborted) onClose();
    } catch (error) {
      if (!controller.signal.aborted) setError(apiErrorMessage(error));
    } finally {
      if (!controller.signal.aborted) setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-[420px] space-y-3" aria-busy={isSubmitting}>
      <label htmlFor={nameId} className="block text-[13px] font-medium">Your full name</label>
      <input id={nameId} name="fullName" type="text" autoComplete="name" required maxLength={255} autoFocus value={name} onChange={(event) => setName(event.target.value)} disabled={isSubmitting} placeholder="Enter your full name" className="h-11 w-full rounded-lg border border-divider bg-surface px-3.5 text-sm outline-none transition-colors placeholder:text-input-outline/80 hover:border-input-outline/60 focus:border-primary focus:ring-3 focus:ring-primary/10 disabled:bg-page" />
      <p className="text-xs leading-relaxed text-secondary-text">Check your spelling before saving. Your name can only be added once.</p>
      {error && <div className="flex items-start gap-2 rounded-lg border border-divider bg-page p-3 text-xs leading-relaxed" role="alert"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" /><p>{error}</p></div>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={isSubmitting} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-white transition-colors hover:bg-action-hover disabled:cursor-wait disabled:opacity-70">
          {isSubmitting ? <><LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Saving…</> : <><Check size={16} aria-hidden="true" />Save name</>}
        </button>
        <button type="button" className="min-h-11 rounded-lg px-4 text-sm text-secondary-text transition-colors hover:bg-page" onClick={() => { requestRef.current?.abort(); onClose(); }}>Cancel</button>
      </div>
    </form>
  );
};

export default FullNameForm;
