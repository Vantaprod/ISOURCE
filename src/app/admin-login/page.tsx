"use client";

import { useState } from "react";
import { adminLoginAction } from "@/app/actions/auth";
import { ShieldCheck, Loader2, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const res = await adminLoginAction(formData);
    if (res?.error) {
      setError(res.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-8">
          <div className="h-12 w-12 bg-orange-100 text-[#f97316] rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="text-xl font-extrabold tracking-tight text-slate-900 mb-1">
            Isource <span className="text-[#f97316]">Admin</span>
          </div>
          <h1 className="text-lg font-bold text-slate-800 mt-3">Staff Portal Login</h1>
          <p className="text-sm text-slate-500 mt-1">
            Restricted to authorized Isource administrators only.
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Staff Email
            </label>
            <input
              type="email"
              name="email"
              required
              className="w-full h-11 border border-slate-300 rounded-lg px-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f97316]"
              placeholder="admin@isourcemarket.com"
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
              className="w-full h-11 border border-slate-300 rounded-lg px-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f97316]"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Lock className="h-4 w-4" /> Sign In to Admin
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Public customer login is available on the main storefront.
        </p>
      </div>
    </div>
  );
}