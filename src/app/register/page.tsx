"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, User, Phone, ArrowRight, ShieldCheck, TrendingUp, Zap, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1500);
  };

  return (
    <div className="min-h-screen flex">
      {/* LEFT SIDE - REGISTRATION FORM */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 bg-white w-full lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          
          {/* Logo Section - Using exact same baseline alignment as login */}
          <div className="flex items-end gap-2 mb-10">
            <img 
              src="/images/isource-logo.png?v=2" 
              alt="Isource Logo" 
              className="h-16 w-auto object-contain" 
            />
            <span className="text-3xl font-extrabold tracking-tight text-[#f97316] pb-1">
              Sellers
            </span>
          </div>

          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Create an account
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Join Isource to start shopping and selling.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            
            {/* First & Last Name Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">First name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all sm:text-sm"
                    placeholder="John"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Last name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all sm:text-sm"
                    placeholder="Doe"
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all sm:text-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="tel"
                  required
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all sm:text-sm"
                  placeholder="08012345678"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#f97316] hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#f97316] disabled:opacity-70 transition-all"
            >
              {isLoading ? "Creating account..." : "Create Account"}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#f97316] hover:text-orange-700">
              Sign in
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
            The marketplace built for your growth.
          </h1>
          <p className="text-lg text-slate-300 mb-10">
            Join thousands of sellers scaling their business on Isource.
          </p>

          <div className="space-y-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-5 flex items-start gap-4 transform transition hover:-translate-y-1 hover:bg-white/15">
              <div className="p-3 bg-orange-500/20 rounded-lg text-orange-400">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Scale Your Reach</h3>
                <p className="text-sm text-slate-400 mt-1">Access a nationwide customer base actively searching for your products.</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-5 flex items-start gap-4 transform transition hover:-translate-y-1 hover:bg-white/15">
              <div className="p-3 bg-emerald-500/20 rounded-lg text-emerald-400">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Fast & Secure Payouts</h3>
                <p className="text-sm text-slate-400 mt-1">Track your earnings in real-time and receive settlements directly to your bank.</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-5 flex items-start gap-4 transform transition hover:-translate-y-1 hover:bg-white/15">
              <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
                <ShieldCheck className="h-6 w-6" />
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