"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { AlertCircle, ArrowLeft, Lock } from "lucide-react";

interface AdminLoginProps {
  authorizedEmailHint: string;
}

export function AdminLogin({ authorizedEmailHint }: AdminLoginProps) {
  const { signIn } = useAuthActions();

  const [email, setEmail] = useState(authorizedEmailHint);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("email", email.trim().toLowerCase());
      formData.set("password", password);
      formData.set("flow", "signIn");
      await signIn("password", formData);
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      if (raw.toLowerCase().includes("restricted")) {
        setError(
          `Sign-in is restricted strictly to ${authorizedEmailHint}.`
        );
      } else if (raw.toLowerCase().includes("disabled")) {
        setError(
          "The administrator account has not been created yet. Use the one-time Convex CLI setup command in ARCHITECTURE.md."
        );
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-5 py-12 text-charcoal">
      <div className="w-full max-w-md border border-hairline bg-white p-8 shadow-[0_18px_48px_-28px_rgba(27,28,27,0.22)] sm:p-10">
        <div className="flex flex-col items-center text-center">
          <span className="relative h-14 w-14 overflow-hidden rounded-full border border-antique-gold/60 bg-white">
            <Image
              src="/images/logo.jpeg"
              alt="Simharchana Events logo"
              fill
              sizes="56px"
              className="object-contain p-0.5"
            />
          </span>
          <p className="mt-4 editorial-label">Simharchana Events</p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-charcoal">
            Admin Sign In
          </h1>
          <div className="editorial-divider mt-4" />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 border border-red-800/30 bg-red-50 p-3.5 text-xs text-red-950"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[10.5px] font-medium tracking-[0.2em] text-charcoal uppercase"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-hairline bg-ivory px-3.5 py-3 text-sm text-charcoal focus:border-antique-gold focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[10.5px] font-medium tracking-[0.2em] text-charcoal uppercase"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-hairline bg-ivory px-3.5 py-3 text-sm text-charcoal focus:border-antique-gold focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 bg-charcoal px-6 py-3.5 text-[11px] font-medium tracking-[0.22em] text-soft-white uppercase transition-colors hover:bg-antique-gold disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>{submitting ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] font-light leading-relaxed text-warm-grey">
          Public registration is disabled. Email password recovery is not
          enabled yet — to reset the password securely, use the Convex Dashboard
          or CLI procedure documented in{" "}
          <code className="text-charcoal">ARCHITECTURE.md</code>.
        </p>

        <div className="mt-6 border-t border-hairline pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] text-warm-grey uppercase hover:text-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
