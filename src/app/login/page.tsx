"use client";

import { useState } from "react";
import { loginAction } from "@/app/actions/auth";
import Link from "next/link";
import { ShieldCheck, TrendingUp, Headphones, Loader2 } from "lucide-react";

export default function LoginPage() {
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

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Welcome Back</h1>
            <p className="text-slate-500">Sign in to your Isource account to manage your store.</p>
          </div>

          {error && <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input type="email" name="email" required className="w-full h-11 border border-slate-300 rounded-lg px-3" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" name="password" required className="w-full h-11 border border-slate-300 rounded-lg px-3" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="w-full h-11 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50 flex justify-center items-center">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link href="/register" className="font-bold text-[#f97316] hover:underline">Create one</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-slate-900 text-white p-12 flex-col justify-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#f97316] opacity-20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10 max-w-lg">
          <h2 className="text-4xl font-extrabold mb-4 leading-tight">The marketplace built for your growth.</h2>
          <p className="text-slate-300 text-lg mb-10">Join thousands of sellers scaling their business on Isource.</p>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="bg-orange-500/20 p-3 rounded-lg shrink-0"><TrendingUp className="h-6 w-6 text-[#f97316]" /></div>
              <div><h3 className="font-bold text-lg mb-1">Scale Your Reach</h3><p className="text-sm text-slate-400">Access a nationwide customer base actively searching for your products.</p></div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-green-500/20 p-3 rounded-lg shrink-0"><ShieldCheck className="h-6 w-6 text-green-400" /></div>
              <div><h3 className="font-bold text-lg mb-1">Fast & Secure Payouts</h3><p className="text-sm text-slate-400">Track your earnings in real-time and receive settlements directly to your bank.</p></div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-blue-500/20 p-3 rounded-lg shrink-0"><Headphones className="h-6 w-6 text-blue-400" /></div>
              <div><h3 className="font-bold text-lg mb-1">Dedicated Support</h3><p className="text-sm text-slate-400">Our vendor success team is here to help you optimize and grow 24/7.</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}