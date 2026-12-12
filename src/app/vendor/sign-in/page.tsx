"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, ArrowRight, ShieldCheck, TrendingUp, Zap, Loader2 } from "lucide-react";
import { vendorLoginAction } from "@/app/actions/auth";

export default function VendorSignInPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await vendorLoginAction(formData);

    // If we get here, login failed (successful login redirects via `redirect()` in loginAction)
    if (res?.error) {
      setError(res.error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-white">
      
      {/* LEFT SIDE - SIGN IN FORM */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 lg:w-1/2">
        <div className="mx-auto w-full max-w-sm lg:max-w-md">
          
          {/* Logo / Brand */}
          <div className="flex items-end gap-3 mb-10">
            <img src="/images/isource-logo.png" alt="Isource" style={{ height: "48px", width: "auto" }} />
            <span className="text-[28px] font-extrabold tracking-tight text-orange-500 leading-none mb-[2px]">
              Sellers
            </span>
          </div>

          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to manage your store, track orders, and grow your business.
          </p>

          {error && (
            <div className="mt-6 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-200">
              {error}
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="email" 
                    name="email" 
                    required 
                    placeholder="vendor@example.com" 
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 sm:text-sm" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="password" 
                    name="password" 
                    required 
                    placeholder="••••••••" 
                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 sm:text-sm" 
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input id="remember-me" type="checkbox" className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-slate-300 rounded" />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-700">Remember me</label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-orange-600 hover:text-orange-500">Forgot password?</a>
              </div>
            </div>

            <div>
              <button 
                type="submit" 
                disabled={isLoading} 
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 transition-colors"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">New to Isource Sellers?</span>
              </div>
            </div>

            <div className="mt-6">
              <Link href="/sell" className="w-full flex justify-center py-2.5 px-4 border border-slate-300 rounded-lg shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors">
                Create a seller account
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - PROMO PANEL */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#0B1120] flex-col justify-center p-12 overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#f97316] rounded-full mix-blend-screen filter blur-[120px] opacity-30 translate-x-1/3 -translate-y-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#ea580c] rounded-full mix-blend-screen filter blur-[100px] opacity-20 -translate-x-1/3 translate-y-1/3 pointer-events-none" />
        
        <div className="relative z-10 max-w-lg mx-auto">
          <h1 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
            Empower your<br />business with Isource.
          </h1>
          <p className="mt-4 text-lg text-slate-300">
            Join thousands of top vendors reaching millions of customers nationwide.
          </p>

          <div className="mt-12 space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.04] border border-white/5">
              <div className="bg-white/10 p-2 rounded-lg">
                <TrendingUp className="h-6 w-6 text-orange-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Scale Your Reach</h3>
                <p className="text-sm text-slate-400 mt-1">Access a nationwide customer base actively searching for your products.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.04] border border-white/5">
              <div className="bg-white/10 p-2 rounded-lg">
                <ShieldCheck className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Fast & Secure Payouts</h3>
                <p className="text-sm text-slate-400 mt-1">Track your earnings in real-time and receive settlements directly to your bank.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.04] border border-white/5">
              <div className="bg-white/10 p-2 rounded-lg">
                <Zap className="h-6 w-6 text-amber-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Dedicated Support</h3>
                <p className="text-sm text-slate-400 mt-1">Our vendor success team is here to help you optimize and grow 24/7.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}