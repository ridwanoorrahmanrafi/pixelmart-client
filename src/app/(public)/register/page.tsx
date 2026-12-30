"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { Eye, EyeOff, Loader2, Upload, UserPlus } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { getFirebaseAuthInstance, isFirebaseConfigured } from "@/lib/firebase";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { validatePasswordStrength } from "@/lib/utils";

function mapRegisterError(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  if (code === "auth/email-already-in-use") return "An account with this email already exists.";
  if (code === "auth/invalid-email") return "Please enter a valid email address.";
  if (code === "auth/weak-password") return "Password is too weak. Use at least 6 chars with uppercase and lowercase.";
  if (code === "auth/unauthorized-domain") {
    return "This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Email/Password sign-up is not enabled in Firebase Console → Authentication → Sign-in method.";
  }
  if (code === "auth/network-request-failed") return "Network error while contacting Firebase. Try again.";
  return err instanceof Error ? err.message : "Could not complete registration.";
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const { setManualAuthFlow, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setPhotoUrl(url);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const auth = getFirebaseAuthInstance();
    if (!auth) {
      setError("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* keys in .env.local or Vercel.");
      return;
    }
    if (name.trim().length < 2) {
      const msg = "Please enter your full name (at least 2 characters).";
      setError(msg);
      toast.error(msg);
      return;
    }
    const passErr = validatePasswordStrength(password);
    if (passErr) {
      setError(passErr);
      toast.error(passErr);
      return;
    }

    setSubmitting(true);
    setManualAuthFlow(true);
    try {
      const finalImage = photoUrl.trim() || "/assets/avatars/buyer-1.svg";
      const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      await updateProfile(cred.user, {
        displayName: name.trim(),
        photoURL: finalImage.startsWith("http") ? finalImage : undefined,
      });
      const token = await cred.user.getIdToken(true);
      const syncedUser = await refreshUser(
        token,
        { name: name.trim(), image: finalImage },
        { throwOnError: true }
      );
      if (!syncedUser) throw new Error("Could not sync your new account profile with the server.");

      await Swal.fire({
        icon: "success",
        title: "Welcome to PixelMart!",
        text: "Your Buyer account has been created successfully.",
        confirmButtonColor: "#1d4ed8",
        confirmButtonText: "Continue",
      });

      const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : null;
      router.replace(safeNext || "/dashboard/buyer");
    } catch (err) {
      const msg = mapRegisterError(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setManualAuthFlow(false);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-atelier-grid flex items-center justify-center px-4 py-12">
      <div className="pm-card w-full max-w-md p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-2"><BrandLogo size="md" /></div>
          <h1 className="pm-section-heading text-2xl sm:text-3xl">Create your account</h1>
          <p className="text-sm text-ink-secondary">
            Register as a Buyer by default. Apply to become a Seller anytime after signing in.
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Firebase config keys are missing. Add <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code> in <code className="font-mono">.env.local</code> / Vercel.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="text-xs font-semibold text-ink">Full Name <span className="text-danger">*</span></label>
            <input id="reg-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Amina Rahman" className="pm-input" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="text-xs font-semibold text-ink">Email Address <span className="text-danger">*</span></label>
            <input id="reg-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="amina@example.com" className="pm-input" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="reg-photo" className="text-xs font-semibold text-ink">Profile Photo (URL or ImgBB)</label>
              <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline cursor-pointer">
                <Upload className="h-3 w-3" /> {uploading ? "Uploading..." : "Upload"}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" disabled={uploading} />
              </label>
            </div>
            <div className="flex items-center gap-2.5">
              {photoUrl && (
                <img src={photoUrl} alt="Preview" className="h-10 w-10 rounded-full object-cover border border-line shrink-0" />
              )}
              <input id="reg-photo" type="url" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://example.com/avatar.png" className="pm-input" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="text-xs font-semibold text-ink">Password <span className="text-danger">*</span></label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPass ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6+ chars, 1 uppercase, 1 lowercase"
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
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px]">
              <span className={hasMinLen ? "text-ok font-semibold" : "text-ink-muted"}>{hasMinLen ? "✓" : "○"} 6+ characters</span>
              <span className={hasUpper ? "text-ok font-semibold" : "text-ink-muted"}>{hasUpper ? "✓" : "○"} 1 uppercase</span>
              <span className={hasLower ? "text-ok font-semibold" : "text-ink-muted"}>{hasLower ? "✓" : "○"} 1 lowercase</span>
            </div>
          </div>

          <button type="submit" disabled={submitting || uploading} className="pm-btn-primary w-full py-2.5">
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account...</> : <><UserPlus className="h-4 w-4" /> Create Buyer Account</>}
          </button>
        </form>

        <p className="text-center text-sm text-ink-secondary">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
