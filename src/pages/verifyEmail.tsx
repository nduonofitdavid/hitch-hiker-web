import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { authErrorMessage, verifyEmail } from "../common/auth";
import useAuth from "../hooks/useAuth";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const navigate = useNavigate();
  const { signOut, setShowAuthScreen } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState(token ? "" : "This verification link is incomplete.");

  // Wait for a click: mail scanners open links and must not verify addresses.
  const confirm = async () => {
    setIsSubmitting(true);
    setError("");
    try {
      await verifyEmail(token);
      signOut();
      setIsComplete(true);
    } catch (error) {
      setError(authErrorMessage(error) === "Invalid token" ? "This link has expired or was already replaced. Sign in to request another." : authErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const openSignIn = () => {
    navigate("/", { replace: true });
    setShowAuthScreen(true);
  };

  return (
    <main id="main-content" className="flex min-h-dvh items-center justify-center px-5 py-28">
      <section className="w-full max-w-[440px] rounded-[20px] border border-divider bg-surface p-6 tablet:p-9" aria-labelledby="verify-title">
        <h1 id="verify-title" className="text-[28px] leading-tight font-semibold tracking-[-0.045em]">{isComplete ? "Email verified." : "Verify your email."}</h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary-text" role="status">{isComplete ? "Your email address is confirmed. Sign in to continue." : "Confirm that this email address is yours."}</p>
        {error && <p className="mt-5 rounded-lg border border-error-border bg-error-bg p-3 text-xs leading-relaxed text-error-text" role="alert">{error}</p>}
        <button type="button" disabled={isSubmitting} onClick={isComplete || error ? openSignIn : confirm} className="mt-7 flex min-h-11 w-full items-center justify-center rounded-lg bg-action px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-action-hover disabled:cursor-wait disabled:opacity-70">{isSubmitting ? "Verifying…" : isComplete || error ? "Continue to sign in" : "Verify email"}</button>
        <Link to="/" className="mt-6 inline-flex min-h-8 items-center text-sm font-medium text-secondary-text underline-offset-4 hover:text-primary hover:underline">Back to Hitch Hiker</Link>
      </section>
    </main>
  );
};

export default VerifyEmail;
