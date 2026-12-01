"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { registerBrand } from "@/app/actions/vendor";
import { ShieldCheck, Upload, FileText, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function BrandRegistrationPage() {
  const router = useRouter();
  const [state, dispatch, pending] = useActionState(registerBrand, null);
  const [showToast, setShowToast] = useState(false);

  if (state?.success && !showToast) {
    setShowToast(true);
    setTimeout(() => router.push("/vendor/products/new"), 2000);
  }

  return (
    <div className="max-w-3xl mx-auto p-6 md:p-10 space-y-8">
      <Link href="/vendor/products/new" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to Product Form
      </Link>

      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Register a Brand</h1>
        <p className="text-slate-500 mt-1">To sell branded products, you must provide proof of authorization.</p>
      </div>

      {showToast && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center gap-3">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-900">Brand Submitted!</h3>
            <p className="text-slate-500">Awaiting Admin approval.</p>
          </div>
        </div>
      )}

      {state?.error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-sm text-red-600">
          <AlertCircle className="h-5 w-5 shrink-0" /> {state.error}
        </div>
      )}

      <form action={dispatch} className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
        
        <div>
          <label className="block text-sm font-bold text-slate-900 mb-1">Brand Name *</label>
          <input name="name" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="e.g. Apple, Nike, Sony" />
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1">Letter of Authorization / Trademark Certificate *</label>
            <p className="text-xs text-slate-500 mb-2">Upload a PDF or Image signed by the brand owner authorizing you to sell.</p>
            <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors">
              <input type="file" name="loaFile" accept="image/*,.pdf" required className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">Click to upload LOA</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1">Product Images Showing Brand *</label>
            <p className="text-xs text-slate-500 mb-2">Upload at least 1 image of the physical product showing the brand tag/logo.</p>
            <div className="relative border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors">
              <input type="file" name="productImages" accept="image/*" multiple required className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <FileText className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">Click to upload Images</p>
            </div>
          </div>
        </div>

        {/* Indemnity Terms */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
          <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#f97316]" /> Indemnity Agreement
          </h3>
          <div className="text-xs text-slate-600 space-y-2 max-h-32 overflow-y-auto mb-4 pr-2">
            <p>By registering this brand, you certify that you are an authorized distributor, reseller, or the legal owner of the trademark. You grant Isource the right to display this brand and its associated products on our platform.</p>
            <p>You agree to upload authentic proof of authorization (LOA or Trademark Certificate) and real product images.</p>
            <p className="font-bold text-slate-900">You explicitly agree to indemnify, defend, and hold harmless Isource, its affiliates, and partners against any and all claims, litigation, damages, or losses arising from the sale of counterfeit, falsified, or unauthorized goods. You accept full legal and financial responsibility for any intellectual property infringement or consumer fraud claims related to your products.</p>
          </div>
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name="termsAccepted" required className="w-5 h-5 text-[#f97316] rounded border-slate-300 focus:ring-[#f97316] mt-0.5" />
            <span className="text-sm font-bold text-slate-900">I agree to the Indemnity Terms and bear full legal responsibility.</span>
          </label>
        </div>

        <button type="submit" disabled={pending} className="w-full h-11 bg-[#f97316] text-white font-bold rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors">
          {pending ? "Submitting..." : "Submit Brand for Approval"}
        </button>
      </form>
    </div>
  );
}