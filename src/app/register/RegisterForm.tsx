"use client";

import { Suspense, useActionState, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { registerCustomer } from "@/app/actions/auth";
import {
  Mail,
  Lock,
  Phone,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

function RegisterInner() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const next =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : undefined;

  const [state, formAction, isPending] = useActionState(
    registerCustomer,
    null as any
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (state?.success && state?.requiresVerification) {
      setShowToast(true);
      const qs = new URLSearchParams();
      if (state.email) qs.set("email", state.email);
      if (next) qs.set("next", next);
      const timer = setTimeout(() => {
        window.location.href = `/verify?${qs.toString()}`;
      }, 900);
      return () => clearTimeout(timer);
    }

    if (state?.success && !state?.requiresVerification) {
      setShowToast(true);
      const dest = state.redirectTo || next || "/account";
      const timer = setTimeout(() => {
        window.location.href = dest;
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [state, next]);

  const isCheckoutFlow = next === "/checkout";
  const loginHref = next
    ? `/login?next=${encodeURIComponent(next)}`
    : "/login";

  return (
    <div className="min-h-screen flex">
      {showToast && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center gap-3">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-900">
              Account Created!
            </h3>
            <p className="text-slate-500">
              {isCheckoutFlow
                ? "Taking you to verification..."
                : "Redirecting..."}
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 bg-white w-full lg:w-1/2">
        <div className="mx-auto w-full max-w-sm lg:max-w-md">
          <div className="flex items-end gap-2 mb-10">
            <img
              src="/images/isource-logo.png?v=2"
              alt="Isource Logo"
              className="h-16 w-auto object-contain"
            />
          </div>

          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Create an account
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {isCheckoutFlow
              ? "Create an account to continue to checkout."
              : "Join Isource to start shopping and track your orders."}
          </p>

          {isCheckoutFlow && (
            <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900">
              <p className="font-bold">Sign in required before checkout</p>
              <p className="mt-0.5 text-orange-800">
                Create your account below to continue to checkout.
              </p>
            </div>
          )}

          {state?.error && (
            <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-sm text-red-600">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p>{state.error}</p>
            </div>
          )}

          <form className="mt-8 space-y-5" action={formAction}>
            {next && <input type="hidden" name="next" value={next} />}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  First name
                </label>
                <input
                  name="firstName"
                  type="text"
                  required
                  className="block w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#f97316]"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Last name
                </label>
                <input
                  name="lastName"
                  type="text"
                  required
                  className="block w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#f97316]"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  name="email"
                  type="email"
                  required
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#f97316]"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  name="phone"
                  type="tel"
                  required
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#f97316]"
                  placeholder="08012345678"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Enter a valid Nigerian number (e.g. 08012345678). A code will
                be sent to this number and your email.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  className="block w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#f97316]"
                  placeholder="Password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-bold text-white bg-[#f97316] hover:bg-orange-600 disabled:opacity-50"
            >
              {isPending ? "Creating account..." : "Create Account"}
              {!isPending && <ArrowRight className="ml-2 h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-[#f97316] hover:text-orange-700"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex lg:flex-1 relative bg-slate-900 overflow-hidden items-center justify-center">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-orange-600/30 blur-[120px]"></div>
        </div>
        <div className="relative z-10 w-full max-w-lg p-12 text-center">
          <ShieldCheck className="h-20 w-20 text-[#f97316] mx-auto mb-6" />
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Shop with Confidence.
          </h1>
          <p className="text-lg text-slate-300">
            Create an account to unlock exclusive deals, track your orders, and
            enjoy a seamless shopping experience.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function CustomerRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
          Loading...
        </div>
      }
    >
      <RegisterInner />
    </Suspense>
  );
}