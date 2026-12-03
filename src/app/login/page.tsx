"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import { Mail, Lock, ArrowRight, ShieldCheck, Zap, Eye, EyeOff, AlertCircle, Star } from "lucide-react";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex">
      {/* LEFT SIDE - FORM */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 bg-white w-full lg:w-1/2">
        <div className="mx-auto w-full max-w-sm lg:max-w-md">
          
          {/* CUSTOMER LOGO (No "Sellers" text) */}
          <div className="flex items-end gap-2 mb-10">
            <img 
              src="/images/isource-logo.png?v=2" 
              alt="Isource Logo" 
              className="h-16 w-auto object-contain" 
            />
          </div>

          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to your Isource account to continue shopping.
          </p>

          {state?.error && (
            <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-sm text-red-600">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p>{state.error}</p>
            </div>
          )}

          <form className="mt-6 space-y-6" action={formAction}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all sm:text-sm"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-slate-700">Password</label>
                  <a href="#" className="text-xs font-semibold text-[#f97316] hover:text-orange-700">Forgot?</a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    className="block w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all sm:text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#f97316] hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#f97316] disabled:opacity-70 transition-all"
            >
              {isPending ? "Signing in..." : "Sign In"}
              {!isPending && <ArrowRight className="ml-2 h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link href="/register" className="font-semibold text-[#f97316] hover:text-orange-700">
              Create one
            </Link>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - PREMIUM VISUALS */}
      <div className="hidden lg:flex lg:flex-1 relative bg-slate-900 overflow-hidden items-center justify-center">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-orange-600/30 blur-[120px]"></div>
          <div className="absolute bottom-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-amber-500/20 blur-[100px]"></div>
        </div>

        <div className="relative z-10 w-full max-w-lg p-12">
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Discover. Shop. Enjoy.
          </h1>
          <p className="text-lg text-slate-300 mb-10">
            Shop from thousands of trusted vendors nationwide, with fast delivery and secure payments.
          </p>

          <div className="space-y-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-5 flex items-start gap-4 transform transition hover:-translate-y-1 hover:bg-white/15">
              <div className="p-3 bg-orange-500/20 rounded-lg text-orange-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-white font-semibold">100% Genuine Products</h3>
                <p className="text-sm text-slate-400 mt-1">Every item is vetted and verified. Shop with confidence knowing you are getting exactly what you paid for.</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-5 flex items-start gap-4 transform transition hover:-translate-y-1 hover:bg-white/15">
              <div className="p-3 bg-emerald-500/20 rounded-lg text-emerald-400">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Fast Nationwide Delivery</h3>
                <p className="text-sm text-slate-400 mt-1">Enjoy fast, reliable delivery with COURIER across Lagos, Abuja, Port Harcourt, and beyond. Track your rider and parcel live, every step of the way.</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-5 flex items-start gap-4 transform transition hover:-translate-y-1 hover:bg-white/15">
              <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
                <Star className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Hassle-Free Returns</h3>
                <p className="text-sm text-slate-400 mt-1">Not satisfied? Return eligible items within 7 days and get your money back. Shop with peace of mind.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}