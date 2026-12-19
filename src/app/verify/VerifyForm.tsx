"use client";

import { Suspense, useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyOtpAction, resendOtpAction } from "@/app/actions/auth";
import { Loader2, ShieldCheck, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

function VerifyInner() {
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";
  const next = searchParams.get("next") || undefined;

  const [email, setEmail] = useState(emailParam);
  const [state, formAction, isPending] = useActionState(verifyOtpAction, null as any);
  const [resendState, resendAction, isResending] = useActionState(resendOtpAction, null as any);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (state?.error) setError(state.error);
    if (state?.success) {
      const dest = state.redirectTo || next || "/account";
      window.location.href = dest;
    }
  }, [state, next]);

  useEffect(() => {
    if (resendState?.error) setError(resendState.error);
    if (resendState?.success) setInfo(resendState.message || "A new code was sent.");
  }, [resendState]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="text-center mb-6">
          <div className="h-12 w-12 bg-orange-100 text-[#f97316] rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-1">Verify your account</h1>
          <p className="text-sm text-slate-500">
            We sent a 6-digit code to your email and phone number. Enter it below to continue.
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm flex items-start gap-2">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /> <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="p-3 mb-4 bg-emerald-50 text-emerald-700 rounded-lg text-sm flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" /> <span>{info}</span>
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-11 border border-slate-300 rounded-lg px-3"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Verification Code</label>
            <input
              name="code"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              className="w-full h-12 border border-slate-300 rounded-lg px-3 text-center text-lg font-bold tracking-widest"
              placeholder="123456"
            />
          </div>

          {next && <input type="hidden" name="next" value={next} />}

          <button
            type="submit"
            disabled={isPending}
            className="w-full h-11 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50 flex justify-center items-center"
          >
            {isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify & Continue"}
            {!isPending && <ArrowRight className="ml-2 h-4 w-4" />}
          </button>
        </form>

        <form action={resendAction} className="mt-4">
          <input type="hidden" name="email" value={email} />
          <button
            type="submit"
            disabled={isResending || !email}
            className="w-full h-10 border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 disabled:opacity-50"
          >
            {isResending ? "Resending..." : "Resend code"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already verified?{" "}
          <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-bold text-[#f97316] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyClient() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Loading...</div>}>
      <VerifyInner />
    </Suspense>
  );
}