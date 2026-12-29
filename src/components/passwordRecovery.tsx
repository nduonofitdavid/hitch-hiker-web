import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, ArrowRight, LoaderCircle, MailCheck } from "lucide-react";
import AuthField from "./authField";
import { authErrorMessage, requestPasswordRecovery } from "../common/auth";

type PasswordRecoveryProps = {
  initialEmail?: string;
  autoFocus?: boolean;
  /** "auth" matches the sign-in dialog, which stays light in both themes. */
  appearance?: "app" | "auth";
};

const PasswordRecovery = ({ initialEmail = "", autoFocus = false, appearance = "app" }: PasswordRecoveryProps) => {
  const emailId = useId();
  const inDialog = appearance === "auth";
  const requestRef = useRef<AbortController | null>(null);
  const [email, setEmail] = useState(initialEmail);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => requestRef.current?.abort(), []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setIsSubmitting(true);
    setError("");

    try {
      await requestPasswordRecovery(email, controller.signal);
      if (!controller.signal.aborted) setIsSent(true);
    } catch (error) {
      if (!controller.signal.aborted) setError(authErrorMessage(error));
    } finally {
      if (!controller.signal.aborted) setIsSubmitting(false);
    }
  };

  if (isSent) return (
    <div>
      <div className={inDialog ? "rounded-2xl bg-tint p-4" : "rounded-xl border border-divider bg-selected-item/50 p-4"} role="status">
        <MailCheck size={22} className={`mb-3 ${inDialog ? "text-hitch" : "text-primary"}`} aria-hidden="true" />
        <p className="text-sm font-semibold">Check your inbox</p>
        <p className={`mt-2 text-sm leading-relaxed ${inDialog ? "text-midnight/72" : "text-secondary-text"}`}>If an eligible account exists for {email.trim()}, a password reset link will be sent. Check your spam folder too.</p>
      </div>
      <button type="button" className={`mt-4 min-h-11 text-sm font-medium underline-offset-4 hover:underline ${inDialog ? "text-hitch" : "text-primary"}`} onClick={() => setIsSent(false)}>Try another email address</button>
    </div>
  );

  return (
    <form className="space-y-4" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      {inDialog ? (
        <AuthField id={emailId} label="Email address" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={255} autoFocus={autoFocus} value={email} onChange={(event) => setEmail(event.target.value)} disabled={isSubmitting} placeholder="you@example.com" />
      ) : (
        <div>
          <label className="block text-[13px] font-medium" htmlFor={emailId}>Email address</label>
          <input id={emailId} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={255} autoFocus={autoFocus} value={email} onChange={(event) => setEmail(event.target.value)} disabled={isSubmitting} placeholder="you@example.com" className="mt-2 h-11 w-full rounded-lg border border-divider bg-surface px-3.5 text-sm outline-none transition-colors placeholder:text-input-outline/80 hover:border-input-outline/60 focus:border-primary focus:ring-3 focus:ring-primary/10 disabled:bg-page" />
        </div>
      )}
      {error && <div className={inDialog ? "flex items-start gap-2.5 rounded-2xl bg-[#FDECEA] p-3.5 text-sm leading-relaxed text-[#A32A1C]" : "flex items-start gap-2 rounded-lg border border-error-border bg-error-bg p-3 text-xs leading-relaxed text-error-text"} role="alert"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" /><p>{error}</p></div>}
      <button type="submit" disabled={isSubmitting} className={`flex w-full items-center justify-center gap-2 font-semibold text-white transition-colors disabled:cursor-wait disabled:opacity-70 ${inDialog ? "h-14 rounded-full bg-hitch text-[17px] hover:bg-[#1548C8]" : "min-h-11 rounded-lg bg-action px-4 py-3 text-sm hover:bg-action-hover"}`}>
        {isSubmitting ? <><LoaderCircle size={17} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Sending link…</> : <>Send reset link<ArrowRight size={16} aria-hidden="true" /></>}
      </button>
    </form>
  );
};

export default PasswordRecovery;
