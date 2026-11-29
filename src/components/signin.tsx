import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, X } from "lucide-react";
import { domAnimation, LazyMotion, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { assets } from "../assets/assets";
import { authErrorMessage } from "../common/auth";
import useAuth from "../hooks/useAuth";
import PasswordRecovery from "./passwordRecovery";

type SignInProps = {
  mode: "signin" | "signup";
  onClose: () => void;
  onSuccess: () => void;
  onChangeMode: (mode: "signin" | "signup") => void;
};

const inputClass = "mt-2 h-11 w-full rounded-lg border border-divider bg-surface px-3.5 text-sm text-main-text shadow-xs outline-none transition-colors placeholder:text-input-outline/80 hover:border-input-outline/60 focus:border-primary focus:ring-3 focus:ring-primary/10 focus-visible:outline-none disabled:bg-page";

const SignIn = ({ mode, onClose, onSuccess, onChangeMode }: SignInProps) => {
  const { signIn, signUp } = useAuth();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isRecovering, setIsRecovering] = useState(false);
  const reducedMotion = useReducedMotion();
  const isSignUp = mode === "signup";

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      requestRef.current?.abort();
      dialog?.close();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get("fullName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (isSignUp && !fullName) {
      const input = event.currentTarget.elements.namedItem("fullName") as HTMLInputElement;
      input.setCustomValidity("Enter your full name.");
      input.reportValidity();
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    setIsSubmitting(true);
    setError("");

    try {
      if (isSignUp) await signUp(fullName, email, password, controller.signal);
      else await signIn(email, password, controller.signal);
      if (!controller.signal.aborted) onSuccess();
    } catch (error) {
      if (!controller.signal.aborted) setError(authErrorMessage(error));
    } finally {
      if (!controller.signal.aborted) setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_32px)] w-[calc(100%_-_32px)] max-w-[440px] overflow-y-auto rounded-[20px] border border-divider/80 bg-surface p-0 text-main-text shadow-[0_24px_100px_#192b3433] backdrop:bg-black/40 backdrop:backdrop-blur-[3px]"
      aria-labelledby="auth-title"
      aria-describedby="auth-description"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <LazyMotion features={domAnimation}>
      <m.div initial={{ opacity: reducedMotion ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
        <div className="relative px-6 pt-9 pb-8 tablet:px-9 tablet:pt-10">
          <button type="button" className="absolute top-2 right-2 grid size-10 place-items-center rounded-full text-secondary-text transition-colors hover:bg-page" onClick={onClose} aria-label="Close sign-in dialog">
            <X size={18} aria-hidden="true" />
          </button>
          <div className="mb-6 flex items-center justify-center gap-2.5 text-base font-semibold tracking-[-0.04em]">
            <img src={assets.logoPlain} className="brand-mark h-7 w-8" alt="" />
            Hitch Hiker
          </div>
          <h2 id="auth-title" className="text-center text-[25px] leading-tight font-semibold tracking-[-0.045em]">
            {isRecovering ? "Forgot your password?" : isSignUp ? "Your next chapter starts here." : "Good to have you back."}
          </h2>
          <p id="auth-description" className="mt-2 text-center text-[13px] leading-relaxed text-secondary-text">
            {isRecovering ? "We’ll email you a link to choose a new password." : isSignUp ? "Create an account to make the city yours." : "Sign in to continue your journey."}
          </p>

          {isRecovering ? <div className="mt-7"><PasswordRecovery autoFocus /></div> : <form className="mt-7 space-y-[18px]" onSubmit={handleSubmit} aria-busy={isSubmitting}>
            {isSignUp && <div>
              <label className="block text-[13px] font-medium" htmlFor="auth-name">Full name</label>
              <input id="auth-name" name="fullName" type="text" autoComplete="name" placeholder="Your full name" className={inputClass} required maxLength={255} autoFocus disabled={isSubmitting} onInput={(event) => event.currentTarget.setCustomValidity("")} />
            </div>}
            <div>
              <label className="block text-[13px] font-medium" htmlFor="auth-email">Email address</label>
              <input id="auth-email" name="email" type="email" autoComplete={isSignUp ? "email" : "username"} inputMode="email" placeholder="you@example.com" className={inputClass} required maxLength={255} autoFocus={!isSignUp} disabled={isSubmitting} />
            </div>
            <div>
              <div className="flex items-center justify-between gap-3">
                <label className="block text-[13px] font-medium" htmlFor="auth-password">Password</label>
                {!isSignUp && <button type="button" className="text-xs font-medium text-primary underline-offset-4 hover:underline disabled:opacity-50" disabled={isSubmitting} onClick={() => { setError(""); setIsRecovering(true); }}>Forgot password?</button>}
              </div>
              <div className="relative">
                <input id="auth-password" name="password" type={showPassword ? "text" : "password"} autoComplete={isSignUp ? "new-password" : "current-password"} placeholder={isSignUp ? "Create a password" : "Enter your password"} className={`${inputClass} pr-12`} required minLength={isSignUp ? 8 : undefined} maxLength={128} disabled={isSubmitting} aria-describedby={isSignUp ? "password-hint" : undefined} />
                <button type="button" className="absolute top-2 right-0 grid size-11 place-items-center rounded-r-lg text-secondary-text hover:text-primary" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
              {isSignUp && <p id="password-hint" className="mt-2 text-xs text-secondary-text">Use at least 8 characters.</p>}
            </div>

            {error && <div className="flex items-start gap-2 rounded-lg border border-error-border bg-error-bg p-3 text-xs leading-relaxed text-error-text" role="alert">
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>{error}</p>
            </div>}

            <button type="submit" disabled={isSubmitting} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-action px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-action-hover disabled:cursor-wait disabled:opacity-70">
              {isSubmitting ? <><LoaderCircle size={17} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />{isSignUp ? "Creating your account…" : "Signing you in…"}</> : <>{isSignUp ? "Create account" : "Sign in"}<ArrowRight size={16} aria-hidden="true" /></>}
            </button>
          </form>}
        </div>

        <div className="rounded-b-[20px] border-t border-divider/70 bg-page/70 px-6 py-5 text-center text-[13px] text-secondary-text">
          {isRecovering ? <button type="button" className="inline-flex min-h-6 items-center justify-center gap-2 font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setIsRecovering(false)}><ArrowLeft size={15} aria-hidden="true" />Back to sign in</button> : <>
          {isSignUp ? "Already have an account?" : "New to Hitch Hiker?"}{" "}
          <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50" disabled={isSubmitting} onClick={() => onChangeMode(isSignUp ? "signin" : "signup")}>
            {isSignUp ? "Sign in" : "Create an account"}
          </button>
          </>}
        </div>
      </m.div>
      </LazyMotion>
    </dialog>
  );
};

export default SignIn;
