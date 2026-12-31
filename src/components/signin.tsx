import { isAxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Eye, EyeOff, LoaderCircle, MailCheck, X } from "lucide-react";
import googleIcon from "../assets/icons/google.svg";
import { authErrorMessage, resendVerification, startGoogleSignIn } from "../common/auth";
import useAuth from "../hooks/useAuth";
import AuthField from "./authField";
import LogoMark from "../brand/logoMark";
import Padi from "../brand/padi";
import PasswordRecovery from "./passwordRecovery";

type SignInProps = {
  mode: "signin" | "signup";
  onClose: () => void;
  onSuccess: () => void;
  onChangeMode: (mode: "signin" | "signup") => void;
};

/* The API's reply when the password is right but the email is not verified. */
const UNVERIFIED = "Verify your email before logging in";

const copy = {
  signin: {
    title: "Good to have you back.",
    description: "Sign in to continue your journey.",
    google: "Sign in with Google",
    submit: "Sign in",
    submitting: "Signing you in…",
    question: "New to Hitch Hiker?",
    switchTo: "Create an account",
  },
  signup: {
    title: "Your next chapter starts here.",
    description: "Create an account to make the city yours.",
    google: "Sign up with Google",
    submit: "Create account",
    submitting: "Creating your account…",
    question: "Already have an account?",
    switchTo: "Sign in",
  },
};

const SignIn = ({ mode, onClose, onSuccess, onChangeMode }: SignInProps) => {
  const { signIn, signUp } = useAuth();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState<"form" | "google" | "resend" | null>(null);
  const [error, setError] = useState("");
  const [isRecovering, setIsRecovering] = useState(false);
  // Set when a password is right but the address is not verified yet.
  const [unverifiedEmail, setUnverifiedEmail] = useState("");
  // Set once a verification link has been requested, to show the inbox message.
  const [inboxEmail, setInboxEmail] = useState("");
  const [hasResent, setHasResent] = useState(false);
  const [isTypingPassword, setIsTypingPassword] = useState(false);
  const [isLongEnough, setIsLongEnough] = useState(false);
  const isSignUp = mode === "signup";
  const isSubmitting = pending !== null;
  const text = copy[mode];
  // Padi turns away while a hidden password is being typed.
  const isLookingAway = isTypingPassword && !showPassword;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      requestRef.current?.abort();
      dialog?.close();
    };
  }, []);

  // Coming back from Google's page can restore this one with the button still busy.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(null);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const run = async (action: "form" | "google" | "resend", request: (signal: AbortSignal) => Promise<void>) => {
    if (pending) return false;
    const controller = new AbortController();
    requestRef.current = controller;
    setPending(action);
    setError("");
    setUnverifiedEmail("");
    try {
      await request(controller.signal);
    } catch (error) {
      if (controller.signal.aborted) return false;
      setError(authErrorMessage(error));
      setPending(null);
      return false;
    }
    if (controller.signal.aborted) return false;
    // Google takes over the page, so its button stays busy until then.
    if (action !== "google") setPending(null);
    return true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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

    if (isSignUp) {
      if (await run("form", (signal) => signUp(fullName, email, password, signal))) setInboxEmail(email);
      return;
    }
    const signedIn = await run("form", async (signal) => {
      try {
        await signIn(email, password, signal);
      } catch (error) {
        if (!signal.aborted && authErrorMessage(error) === UNVERIFIED) setUnverifiedEmail(email);
        throw error;
      }
    });
    if (signedIn) onSuccess();
  };

  const continueWithGoogle = () => run("google", async (signal) => {
    try {
      await startGoogleSignIn(signal);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 503) throw new Error("Google sign-in isn’t available right now. Please use your email.", { cause: error });
      throw error;
    }
  });

  const resend = async (email: string) => {
    const sent = await run("resend", async (signal) => {
      await resendVerification(email, signal);
    });
    if (!sent) return;
    setHasResent(true);
    setInboxEmail(email);
  };

  const changeMode = () => {
    setError("");
    setUnverifiedEmail("");
    setShowPassword(false);
    setIsTypingPassword(false);
    setIsLongEnough(false);
    onChangeMode(isSignUp ? "signin" : "signup");
  };

  const backToSignIn = () => {
    setError("");
    setInboxEmail("");
    setHasResent(false);
    setIsRecovering(false);
    if (isSignUp) onChangeMode("signin");
  };

  const alert = error && (
    <div className="mb-[18px] flex items-start gap-2.5 rounded-2xl bg-[#FDECEA] p-3.5 text-sm leading-relaxed text-[#A32A1C]" role="alert">
      <AlertCircle size={17} className="mt-[3px] shrink-0" aria-hidden="true" />
      <p>
        {error}
        {unverifiedEmail && (
          <>
            {". "}
            <button type="button" className="font-semibold underline underline-offset-4 focus-visible:outline-sky-brand" onClick={() => void resend(unverifiedEmail)}>
              Resend link
            </button>
          </>
        )}
      </p>
    </div>
  );

  const linkClass = "font-semibold text-hitch underline-offset-4 hover:underline focus-visible:outline-sky-brand disabled:opacity-50";

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog fixed inset-0 m-0 size-full max-h-none max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 font-body text-midnight [color-scheme:light] scrollbar-none"
      aria-labelledby="auth-title"
      aria-describedby="auth-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {/* Centred on wider screens, a sheet along the bottom on phones */}
      <div
        className="flex min-h-full items-end justify-center pt-[72px] min-[641px]:items-center min-[641px]:px-4 [@media(min-width:641px)_and_(max-height:800px)]:pb-4"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div className="auth-card relative w-full min-[641px]:max-w-[448px]">
          <div className="auth-padi absolute right-7 bottom-[calc(100%-3px)] min-[641px]:right-11" aria-hidden="true">
            {isLookingAway ? (
              <Padi tone="white" pose="back" gear="backpack" width={62} />
            ) : isSignUp && !inboxEmail ? (
              <Padi tone="sky" gear="suitcase" width={62} />
            ) : (
              <div className="auth-padi-hop">
                <Padi tone="white" pose="wave" eyes="happy" width={62} />
              </div>
            )}
          </div>

          <div className="relative rounded-t-[32px] bg-white px-6 pt-[22px] pb-[max(28px,env(safe-area-inset-bottom))] min-[641px]:rounded-[36px] min-[641px]:px-9 min-[641px]:pt-7 min-[641px]:pb-8 min-[641px]:shadow-[0_30px_70px_rgba(10,18,48,.35)]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2.5 font-heading text-lg leading-[1.21] font-semibold tracking-[-0.02em]">
                <LogoMark className="h-[22px] w-[30px]" />
                Hitch Hiker
              </span>
              <button
                type="button"
                className="-mr-2 grid size-11 place-items-center rounded-full bg-tint transition-colors hover:bg-[#DCE6FF] focus-visible:outline-offset-2 focus-visible:outline-sky-brand"
                onClick={onClose}
                aria-label="Close sign-in dialog"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <h2
              id="auth-title"
              className="mt-4 font-heading text-[28px] leading-[1.12] font-semibold tracking-[-0.03em] text-balance min-[641px]:mt-[22px] min-[641px]:text-[30px] min-[641px]:leading-[1.12]"
            >
              {inboxEmail ? "Check your inbox." : isRecovering ? "Forgot your password?" : text.title}
            </h2>
            <p
              id="auth-description"
              className="mt-1.5 mb-[18px] text-[15px] leading-normal text-midnight/72 min-[641px]:mt-2 min-[641px]:mb-[22px] min-[641px]:text-base min-[641px]:leading-normal"
            >
              {inboxEmail ? "Open the link we emailed you to verify your address, then sign in." : isRecovering ? "We’ll email you a link to choose a new password." : text.description}
            </p>

            {inboxEmail ? (
              <>
                <div className="mb-[18px] rounded-2xl bg-tint p-4" role="status">
                  <MailCheck size={22} className="text-hitch" aria-hidden="true" />
                  <p className="mt-3 font-semibold break-words">{inboxEmail}</p>
                  <p className="mt-1 text-sm leading-relaxed text-midnight/72">
                    {hasResent ? "We’ve sent another link. " : ""}Nothing there? Check your spam folder. If you already have an account, sign in instead.
                  </p>
                </div>
                {alert}
                <button
                  type="button"
                  className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-hitch text-[17px] font-semibold text-white transition-colors hover:bg-[#1548C8] focus-visible:outline-offset-2 focus-visible:outline-sky-brand disabled:cursor-wait disabled:opacity-70"
                  disabled={isSubmitting}
                  onClick={() => void resend(inboxEmail)}
                >
                  {isSubmitting && <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                  {isSubmitting ? "Sending link…" : "Resend link"}
                </button>
              </>
            ) : isRecovering ? (
              <PasswordRecovery appearance="auth" autoFocus />
            ) : (
              <>
                <button
                  type="button"
                  className="flex h-[54px] w-full items-center justify-center gap-3 rounded-full border-[1.5px] border-midnight/18 bg-white text-base font-semibold transition-colors hover:border-midnight focus-visible:outline-offset-2 focus-visible:outline-sky-brand disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                  onClick={continueWithGoogle}
                >
                  {pending === "google" ? <LoaderCircle size={20} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <img src={googleIcon} width={20} height={20} alt="" />}
                  {pending === "google" ? "Opening Google…" : text.google}
                </button>

                <div className="my-[18px] flex items-center gap-3.5 text-sm leading-[1.21] text-midnight/68">
                  <span className="h-px flex-1 bg-midnight/12" />
                  or use your email
                  <span className="h-px flex-1 bg-midnight/12" />
                </div>

                {/* Keyed by mode so a password never carries over between the two forms */}
                <form key={mode} onSubmit={handleSubmit} aria-busy={isSubmitting}>
                  <div className="flex flex-col gap-2.5">
                    {isSignUp && (
                      <AuthField
                        id="auth-name"
                        label="Full name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        required
                        maxLength={255}
                        autoFocus
                        disabled={isSubmitting}
                        onInput={(event) => event.currentTarget.setCustomValidity("")}
                      />
                    )}
                    <AuthField
                      id="auth-email"
                      label="Email address"
                      name="email"
                      type="email"
                      autoComplete={isSignUp ? "email" : "username"}
                      inputMode="email"
                      placeholder="you@example.com"
                      required
                      maxLength={255}
                      autoFocus={!isSignUp}
                      disabled={isSubmitting}
                    />
                    <AuthField
                      id="auth-password"
                      label="Password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={isSignUp ? "new-password" : "current-password"}
                      placeholder={isSignUp ? "Create a password" : "Enter your password"}
                      required
                      minLength={isSignUp ? 8 : undefined}
                      maxLength={128}
                      disabled={isSubmitting}
                      aria-describedby={isSignUp ? "password-hint" : undefined}
                      onFocus={() => setIsTypingPassword(true)}
                      onBlur={() => setIsTypingPassword(false)}
                      onInput={(event) => setIsLongEnough(event.currentTarget.value.length >= 8)}
                      action={
                        <button
                          type="button"
                          className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-full focus-visible:-outline-offset-2 focus-visible:outline-sky-brand"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                        </button>
                      }
                    />
                  </div>

                  <div className="mt-2.5 mb-[18px] flex min-h-[26px] items-center text-sm leading-[1.21]">
                    {isSignUp ? (
                      <p id="password-hint" className={`flex items-center gap-2 ${isLongEnough ? "font-semibold text-hitch" : "text-midnight/72"}`}>
                        {isLongEnough && <Check size={16} strokeWidth={3} aria-hidden="true" />}
                        Use at least 8 characters.
                      </p>
                    ) : (
                      <button
                        type="button"
                        className={`ml-auto py-1 ${linkClass}`}
                        disabled={isSubmitting}
                        onClick={() => {
                          setError("");
                          setIsTypingPassword(false);
                          setIsRecovering(true);
                        }}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  {alert}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-hitch text-[17px] font-semibold text-white transition-colors hover:bg-[#1548C8] focus-visible:outline-offset-2 focus-visible:outline-sky-brand disabled:cursor-wait disabled:opacity-70"
                  >
                    {pending === "form" && <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                    {pending === "form" ? text.submitting : text.submit}
                    {pending !== "form" && <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />}
                  </button>
                </form>
              </>
            )}

            {!inboxEmail && !isRecovering && (
              <p className="mt-[18px] text-center text-[13px] leading-[1.6] text-midnight/72">
                By continuing, you agree to our{" "}
                <a href="/terms" target="_blank" rel="noreferrer" className={linkClass}>Terms of Service<span className="sr-only"> (opens in a new tab)</span></a>{" "}
                and acknowledge our{" "}
                <a href="/privacy" target="_blank" rel="noreferrer" className={linkClass}>Privacy Policy<span className="sr-only"> (opens in a new tab)</span></a>.
              </p>
            )}

            <p className="mt-[18px] text-center text-[15px] leading-[1.75] text-midnight/72">
              {inboxEmail || isRecovering ? (
                <button type="button" className={`inline-flex items-center gap-2 ${linkClass}`} disabled={isSubmitting} onClick={backToSignIn}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back to sign in
                </button>
              ) : (
                <>
                  {text.question}{" "}
                  <button type="button" className={`ml-1 ${linkClass}`} disabled={isSubmitting} onClick={changeMode}>
                    {text.switchTo}
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default SignIn;
