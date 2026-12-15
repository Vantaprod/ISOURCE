"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import Link from "next/link";
import { Loader2, ShoppingBag } from "lucide-react";

function LoginFormContent() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const next =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : undefined;
  const isCheckoutFlow = next === "/checkout";

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const res = await loginAction(formData);
    if (res?.error) {
      setError(res.error);
      setLoading(false);
    }
  }

  const registerHref = next
    ? `/register?next=${encodeURIComponent(next)}`
    : "/register";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      <div className="flex-1 flex flex-col p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200 my-auto mx-auto">
          <div className="text-center mb-8">
            <div className="h-12 w-12 bg-orange-100 text-[#f97316] rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
              Welcome Back
            </h1>
            <p className="text-slate-500">
              {isCheckoutFlow
                ? "Sign in to complete your checkout"
                : "Sign in to your Isource account"}
            </p>
          </div>

          {isCheckoutFlow && (
            <div className="mb-5 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900">
              <p className="font-bold">Sign in required before checkout</p>
              <p className="mt-0.5 text-orange-800">
                Please sign in to continue to checkout. If you don&apos;t have an
                account yet, create one below.
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {next && <input type="hidden" name="next" value={next} />}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                required
                className="w-full h-11 border border-slate-300 rounded-lg px-3"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                required
                className="w-full h-11 border border-slate-300 rounded-lg px-3"
                placeholder="Password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50 flex justify-center items-center"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isCheckoutFlow ? (
                "Sign In & Continue"
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <Link
              href={registerHref}
              className="font-bold text-[#f97316] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:block lg:flex-1 relative bg-slate-900 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop"
          alt="Shopping"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 flex flex-col justify-end p-16 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent">
          <h2 className="text-4xl font-extrabold text-white mb-4">
            Discover the best of Isource.
          </h2>
          <p className="text-lg text-slate-300">
            Shop from thousands of trusted sellers nationwide.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
          Loading...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}