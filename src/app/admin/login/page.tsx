"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth";
import { demoLoginEnabled } from "@/lib/demo-auth";
import { LIMITS } from "@/lib/validation";
import Button from "@/components/Button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.push("/admin");
    } catch (err) {
      const code = (err as { code?: string } | null)?.code ?? "";
      if (code.includes("too-many-requests")) {
        setError("Too many attempts. Wait a few minutes and try again.");
      } else if (code.includes("user-disabled")) {
        setError("This account has been disabled. Contact the site owner.");
      } else if (code.includes("network")) {
        setError("Network problem. Check your connection and try again.");
      } else {
        setError("Incorrect email or password.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-cream">
      <div className="relative hidden w-1/2 overflow-hidden bg-djerba lg:block">
        <div className="tile-placeholder absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-djerba-dark/90 via-djerba/40 to-djerba/20" />

        <div className="relative flex h-full flex-col justify-between p-10 text-cream">
          <p className="font-hand text-3xl leading-none">Djerba Stays</p>
          <div>
            <p className="hand-annotation text-sun">the island, quietly managed</p>
            <p className="mt-4 max-w-sm font-serif text-[30px] leading-[1.2]">
              Houses, messages and photographs — all in one place.
            </p>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-[380px]">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/40 transition-colors hover:text-djerba"
          >
            <ArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
            Back to the site
          </Link>

          <p className="mt-10 font-hand text-[26px] leading-none text-djerba lg:hidden">Djerba Stays</p>
          <h1 className="mt-6 font-serif text-[30px] leading-none text-ink lg:mt-8">Admin sign in</h1>
          <p className="mt-2.5 text-[13px] leading-relaxed text-ink/50">
            Sign in with the account your team set up for you.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="admin-email" className="field-label">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                maxLength={LIMITS.email}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@djerbastays.com"
                className="field"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="field-label">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                maxLength={LIMITS.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="field"
              />
            </div>

            {error && (
              <p className="flex items-start gap-2 rounded-md bg-terracotta/10 px-3.5 py-2.5 text-[12.5px] text-terracotta">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" className="w-full">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          {demoLoginEnabled && (
          <div className="mt-7 rounded-md border border-sun/40 bg-sun/10 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/60">Temporary demo access</p>
            <p className="mt-1.5 font-mono text-[12px] text-ink/70">test@test.com</p>
            <p className="font-mono text-[12px] text-ink/70">testtest</p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink/45">
              For local preview only — disabled in production builds.
            </p>
          </div>
          )}

          <p className="mt-7 border-t border-ink/[0.07] pt-5 text-[11px] leading-relaxed text-ink/35">
            There is no public sign-up — accounts are created by the Djerba Stays team.
          </p>
        </div>
      </div>
    </div>
  );
}
