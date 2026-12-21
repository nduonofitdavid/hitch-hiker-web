import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  X,
} from "lucide-react";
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

const inputClass =
  "mt-2 h-11 w-full rounded-lg border border-divider bg-surface px-3.5 text-sm text-main-text shadow-xs outline-none transition-colors placeholder:text-input-outline/80 hover:border-input-outline/60 focus:border-primary focus:ring-3 focus:ring-primary/10 focus-visible:outline-none disabled:bg-page";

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
      const input = event.currentTarget.elements.namedItem(
        "fullName",
      ) as HTMLInputElement;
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

  const inputClass =
    "block h-12 w-full rounded-xl bg-white/[0.07] px-4 text-[15px] text-white placeholder:text-white/40 transition-colors hover:bg-white/[0.1] focus:bg-white/[0.1] focus:outline-2 focus:-outline-offset-2 focus:outline-white disabled:cursor-not-allowed disabled:opacity-60";

  const textLinkClass =
    "font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-50";

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_32px)] w-[calc(100%_-_32px)] max-w-[440px] overflow-y-auto rounded-[28px] border border-white/10 bg-black p-0 text-white shadow-[0_32px_120px_rgba(0,0,0,0.6)] [color-scheme:dark] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      aria-labelledby="auth-title"
      aria-describedby="auth-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <LazyMotion features={domAnimation}>
        <m.div
          initial={{ opacity: reducedMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="px-6 pb-8 pt-5 sm:px-9 sm:pb-10 sm:pt-6"
        >
          {/* Brand and close share one row, so they sit on one centre line */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-base font-semibold leading-none tracking-[-0.02em]">
              <img
                src={assets.logoPlainWhite}
                className="h-auto w-7"
                alt=""
                width="44"
                height="32"
              />
              Hitch Hiker
            </div>

            <button
              type="button"
              className="-mr-2 grid size-10 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              onClick={onClose}
              aria-label="Close sign-in dialog"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <h2
            id="auth-title"
            className="mt-8 text-[clamp(1.75rem,1.4rem+1.4vw,2rem)] font-semibold leading-[1.1] tracking-[-0.045em]"
          >
            {isRecovering
              ? "Forgot your password?"
              : isSignUp
                ? "Your next chapter starts here."
                : "Good to have you back."}
          </h2>
          <p
            id="auth-description"
            className="mt-3 text-[15px] leading-relaxed text-white/60"
          >
            {isRecovering
              ? "We’ll email you a link to choose a new password."
              : isSignUp
                ? "Create an account to make the city yours."
                : "Sign in to continue your journey."}
          </p>

          {isRecovering ? (
            <div className="mt-8">
              <PasswordRecovery autoFocus />
            </div>
          ) : (
            <form
              className="mt-8 space-y-5"
              onSubmit={handleSubmit}
              aria-busy={isSubmitting}
            >
              {isSignUp && (
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    htmlFor="auth-name"
                  >
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    className={inputClass}
                    required
                    maxLength={255}
                    autoFocus
                    disabled={isSubmitting}
                    onInput={(event) =>
                      event.currentTarget.setCustomValidity("")
                    }
                  />
                </div>
              )}

              <div>
                <label
                  className="mb-2 block text-sm font-medium"
                  htmlFor="auth-email"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete={isSignUp ? "email" : "username"}
                  inputMode="email"
                  placeholder="you@example.com"
                  className={inputClass}
                  required
                  maxLength={255}
                  autoFocus={!isSignUp}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    className="block text-sm font-medium"
                    htmlFor="auth-password"
                  >
                    Password
                  </label>
                  {!isSignUp && (
                    <button
                      type="button"
                      className="text-sm text-white/60 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-50"
                      disabled={isSubmitting}
                      onClick={() => {
                        setError("");
                        setIsRecovering(true);
                      }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isSignUp ? "new-password" : "current-password"
                    }
                    placeholder={
                      isSignUp ? "Create a password" : "Enter your password"
                    }
                    className={`${inputClass} pr-12`}
                    required
                    minLength={isSignUp ? 8 : undefined}
                    maxLength={128}
                    disabled={isSubmitting}
                    aria-describedby={isSignUp ? "password-hint" : undefined}
                  />
                  <button
                    type="button"
                    className="absolute right-0 top-0 grid size-12 place-items-center rounded-xl text-white/50 transition-colors hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                </div>

                {isSignUp && (
                  <p id="password-hint" className="mt-2 text-sm text-white/50">
                    Use at least 8 characters.
                  </p>
                )}
              </div>

              {error && (
                <div
                  className="flex items-start gap-2.5 rounded-2xl bg-red-500/10 p-3.5 text-[13px] leading-relaxed text-red-300"
                  role="alert"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-black transition-colors duration-200 hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    {isSignUp ? "Creating your account…" : "Signing you in…"}
                  </>
                ) : isSignUp ? (
                  "Create account"
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          )}

          {/* Switch between modes: a hairline and a line of text, no band */}
          <div className="mt-8 border-t border-white/10 pt-6 text-sm text-white/60">
            {isRecovering ? (
              <button
                type="button"
                className={`inline-flex items-center gap-2 ${textLinkClass}`}
                onClick={() => setIsRecovering(false)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                Back to sign in
              </button>
            ) : (
              <>
                {isSignUp ? "Already have an account?" : "New to Hitch Hiker?"}{" "}
                <button
                  type="button"
                  className={textLinkClass}
                  disabled={isSubmitting}
                  onClick={() => onChangeMode(isSignUp ? "signin" : "signup")}
                >
                  {isSignUp ? "Sign in" : "Create an account"}
                </button>
              </>
            )}
          </div>
        </m.div>
      </LazyMotion>
    </dialog>
  );
};

export default SignIn;
