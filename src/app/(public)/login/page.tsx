"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getRedirectResult,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import toast from "react-hot-toast";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { getFirebaseAuthInstance, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { getDashboardPathForRole } from "@/lib/utils";

function mapFirebaseError(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Invalid email address or password.";
  }
  if (code === "auth/invalid-email") return "Please enter a valid email address.";
  if (code === "auth/too-many-requests") return "Too many attempts. Please wait a moment and try again.";
  if (code === "auth/popup-closed-by-user") return "Google sign-in popup was closed.";
  if (code === "auth/unauthorized-domain") {
    return "This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.";
  }
  if (code === "auth/operation-not-allowed") {
    return "This sign-in method is not enabled in Firebase Console → Authentication → Sign-in method.";
  }
  if (code === "auth/network-request-failed") return "Network error while contacting Firebase. Try again.";
  return err instanceof Error ? err.message : "Sign in failed.";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { user, isLoading, authError, setManualAuthFlow, refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuthInstance();
    if (!auth) return;
    let active = true;
    getRedirectResult(auth)
      .then(async (cred) => {
        if (!active || !cred) return;
        setGoogleLoading(true);
        setManualAuthFlow(true);
        try {
          const token = await cred.user.getIdToken();
          const freshUser = await refreshUser(
            token,
            { name: cred.user.displayName || undefined, image: cred.user.photoURL || undefined },
            { throwOnError: true }
          );
          if (!freshUser) return;
          toast.success(`Signed in as ${freshUser.name}`);
          const stored = sessionStorage.getItem("pm_google_next");
          sessionStorage.removeItem("pm_google_next");
          const candidate = nextPath || stored;
          router.replace(candidate && candidate.startsWith("/") ? candidate : getDashboardPathForRole(freshUser.role));
        } finally {
          setManualAuthFlow(false);
          if (active) setGoogleLoading(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg = mapFirebaseError(err);
        setError(msg);
        toast.error(msg);
      });
    return () => { active = false; };
  }, [nextPath, refreshUser, router, setManualAuthFlow]);

  useEffect(() => {
    if (!isLoading && user) {
      const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : null;
      router.replace(safeNext || getDashboardPathForRole(user.role));
    }
  }, [user, isLoading, nextPath, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const auth = getFirebaseAuthInstance();
    if (!auth) {
      setError("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* keys in .env.local or Vercel.");
      return;
    }
    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    setManualAuthFlow(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const token = await cred.user.getIdToken();
      const freshUser = await refreshUser(
        token,
        { name: cred.user.displayName || undefined, image: cred.user.photoURL || undefined },
        { throwOnError: true }
      );
      if (!freshUser) {
        setError("Your account could not be verified by the server.");
        return;
      }
      toast.success(`Welcome back, ${freshUser.name}!`);
      const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : null;
      router.replace(safeNext || getDashboardPathForRole(freshUser.role));
    } catch (err) {
      const msg = mapFirebaseError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setManualAuthFlow(false);
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const auth = getFirebaseAuthInstance();
    if (!auth) {
      setError("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* keys in .env.local or Vercel.");
      return;
    }
    setGoogleLoading(true);
    setManualAuthFlow(true);
    setError(null);
    const startRedirect = async () => {
      if (nextPath && nextPath.startsWith("/")) sessionStorage.setItem("pm_google_next", nextPath);
      await signInWithRedirect(auth, googleProvider);
    };
    try {
      if (typeof window === "undefined" || typeof window.open !== "function") {
        await startRedirect();
        return;
      }
      const cred = await signInWithPopup(auth, googleProvider);
      const token = await cred.user.getIdToken();
      const freshUser = await refreshUser(
        token,
        { name: cred.user.displayName || undefined, image: cred.user.photoURL || undefined },
        { throwOnError: true }
      );
      if (!freshUser) {
        setError("Your account could not be verified by the server.");
        return;
      }
      toast.success(`Signed in as ${freshUser.name}`);
      const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : null;
      router.replace(safeNext || getDashboardPathForRole(freshUser.role));
    } catch (err) {
      const code = (err as { code?: string })?.code || "";
      const raw = err instanceof Error ? err.message : "";
      if (code === "auth/popup-blocked" || /window\.open is not a function/i.test(raw)) {
        try {
          await startRedirect();
          return;
        } catch (redirectErr) {
          const msg = mapFirebaseError(redirectErr);
          setError(msg);
          toast.error(msg);
          return;
        }
      }
      const msg = mapFirebaseError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setManualAuthFlow(false);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-atelier-grid flex items-center justify-center px-4 py-12">
      <div className="pm-card w-full max-w-md p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-2"><BrandLogo size="md" /></div>
          <h1 className="pm-section-heading text-2xl sm:text-3xl">Welcome back</h1>
          <p className="text-sm text-ink-secondary">
            Sign in with Firebase to access purchases, private downloads, and your dashboard.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Firebase config keys are missing. Add <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code> in <code className="font-mono">.env.local</code> / Vercel.
          </div>
        )}

        {(error || authError) && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="text-xs font-semibold text-ink">Email Address</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="pm-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="text-xs font-semibold text-ink">Password</label>
            <div className="relative">
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="pm-input pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="pm-btn-primary w-full py-2.5">
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in...</> : <><LogIn className="h-4 w-4" /> Sign In</>}
          </button>
        </form>

        <div className="relative flex items-center">
          <div className="flex-1 border-t border-line" />
          <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-ink-muted">or</span>
          <div className="flex-1 border-t border-line" />
        </div>

        <button
          type="button"
          disabled={googleLoading || !isFirebaseConfigured}
          onClick={handleGoogleSignIn}
          className="pm-btn-outline w-full py-2.5"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
            </svg>
          )}
          Continue with Google
        </button>

        <p className="text-center text-sm text-ink-secondary">
          New to PixelMart?{" "}
          <Link href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"} className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
