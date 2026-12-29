import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { authErrorMessage } from "../common/auth";
import useAuth from "../hooks/useAuth";

const GoogleCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();
  const startedRef = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Google's code works once, so ignore repeated effects.
    if (startedRef.current) return;
    startedRef.current = true;
    const finish = async () => {
      try {
        if (searchParams.has("error")) throw new Error("Google sign-in was cancelled.");
        await signInWithGoogle(searchParams.get("code") ?? "", searchParams.get("state") ?? "");
        navigate("/dashboard", { replace: true });
      } catch (error) {
        setError(authErrorMessage(error));
      }
    };
    void finish();
  }, [navigate, searchParams, signInWithGoogle]);

  return (
    <main id="main-content" className="flex min-h-dvh items-center justify-center px-5 py-12">
      <section className="w-full max-w-[440px] rounded-[20px] border border-divider bg-surface p-6 tablet:p-9">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.045em]">{error ? "We couldn’t sign you in." : "Signing you in…"}</h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary-text" role={error ? "alert" : "status"}>{error || "This will only take a moment."}</p>
        {error && <Link to="/" replace className="mt-6 inline-flex min-h-8 items-center text-sm font-medium text-secondary-text underline-offset-4 hover:text-primary hover:underline">Back to Hitch Hiker</Link>}
      </section>
    </main>
  );
};

export default GoogleCallback;
