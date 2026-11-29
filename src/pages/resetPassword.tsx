import axios from "axios";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { authErrorMessage, resetPassword } from "../common/auth";
import PasswordRecovery from "../components/passwordRecovery";
import useAuth from "../hooks/useAuth";

const inputClass = "mt-2 h-11 w-full rounded-lg border border-divider bg-surface px-3.5 pr-12 text-sm outline-none transition-colors focus:border-primary focus:ring-3 focus:ring-primary/10 disabled:bg-page";

const ResetPassword = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const navigate = useNavigate();
  const { signOut, setShowAuthScreen } = useAuth();
  const requestRef = useRef<AbortController | null>(null);
  const confirmationRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [isInvalidLink, setIsInvalidLink] = useState(false);
  const [error, setError] = useState("");
  const needsRecovery = !token || isInvalidLink;

  useEffect(() => () => requestRef.current?.abort(), []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !token) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = event.currentTarget.elements.namedItem("confirmation") as HTMLInputElement;
    if (password !== confirmation.value) {
      confirmation.setCustomValidity("Your passwords don’t match.");
      confirmation.reportValidity();
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    setIsSubmitting(true);
    setError("");
    try {
      await resetPassword(token, password, controller.signal);
      if (controller.signal.aborted) return;
      signOut();
      setIsComplete(true);
      setSearchParams({}, { replace: true });
    } catch (error) {
      if (controller.signal.aborted) return;
      if (axios.isAxiosError(error) && error.response?.status === 400) setIsInvalidLink(true);
      else setError(authErrorMessage(error));
    } finally {
      if (!controller.signal.aborted) setIsSubmitting(false);
    }
  };

  const openSignIn = () => {
    navigate("/", { replace: true });
    setShowAuthScreen(true);
  };

  return (
    <main id="main-content" className="flex min-h-dvh items-start justify-center px-5 pt-28 pb-12 tablet:items-center tablet:pt-28">
      <section className="w-full max-w-[440px] rounded-[20px] border border-divider bg-surface p-6 shadow-[0_12px_48px_#192b340a] tablet:p-9" aria-labelledby="reset-title">
        <span className="mb-6 grid size-12 place-items-center rounded-full bg-selected-item text-primary">{isComplete ? <Check size={24} aria-hidden="true" /> : <KeyRound size={23} strokeWidth={1.6} aria-hidden="true" />}</span>
        <h1 id="reset-title" className="text-[28px] leading-tight font-semibold tracking-[-0.045em]">{isComplete ? "Password updated." : needsRecovery ? "Let’s get you a new link." : "Choose a new password."}</h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary-text">{isComplete ? "Your new password is ready. Sign in again to continue your journey." : needsRecovery ? "This reset link is missing, expired or has already been used. Enter your email to request another one." : "Use at least 8 characters. You’ll sign in again after changing your password."}</p>

        {isComplete ? <div className="mt-7" role="status"><button type="button" onClick={openSignIn} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-action px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-action-hover">Continue to sign in<ArrowRight size={16} aria-hidden="true" /></button></div> : needsRecovery ? <div className="mt-7"><PasswordRecovery autoFocus /></div> : <form onSubmit={handleSubmit} className="mt-7 space-y-5" aria-busy={isSubmitting}>
          <div>
            <label htmlFor="new-password" className="text-[13px] font-medium">New password</label>
            <div className="relative">
              <input id="new-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} maxLength={128} autoFocus disabled={isSubmitting} className={inputClass} aria-describedby="reset-hint" onInput={() => confirmationRef.current?.setCustomValidity("")} />
              <button type="button" className="absolute top-2 right-0 grid size-11 place-items-center rounded-r-lg text-secondary-text hover:text-primary" aria-label={showPassword ? "Hide passwords" : "Show passwords"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}</button>
            </div>
            <p id="reset-hint" className="mt-2 text-xs text-secondary-text">Between 8 and 128 characters.</p>
          </div>
          <div>
            <label htmlFor="confirm-password" className="text-[13px] font-medium">Confirm new password</label>
            <input ref={confirmationRef} id="confirm-password" name="confirmation" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} maxLength={128} disabled={isSubmitting} className={inputClass} onInput={(event) => event.currentTarget.setCustomValidity("")} />
          </div>
          {error && <div className="flex items-start gap-2 rounded-lg border border-error-border bg-error-bg p-3 text-xs leading-relaxed text-error-text" role="alert"><AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" /><p>{error}</p></div>}
          <button type="submit" disabled={isSubmitting} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-action px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-action-hover disabled:cursor-wait disabled:opacity-70">{isSubmitting ? <><LoaderCircle size={17} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Updating password…</> : <>Update password<ArrowRight size={16} aria-hidden="true" /></>}</button>
        </form>}
        <Link to="/" className="mt-6 inline-flex min-h-8 items-center text-sm font-medium text-secondary-text underline-offset-4 hover:text-primary hover:underline">Back to Hitch Hiker</Link>
      </section>
    </main>
  );
};

export default ResetPassword;
