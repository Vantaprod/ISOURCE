import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Clock, XCircle, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SellPage() {
  const session = await getSession();

  if (session) {
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId },
    });

    if (vendor) {
      // APPROVED: Show info screen instead of redirect
      if (vendor.status === "APPROVED") {
        return (
          <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
            <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="text-green-600" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">You're already a seller</h2>
              <p className="text-sm text-slate-500 mb-6">
                Your store <strong>"{vendor.name}"</strong> is active on Isource. 
                Head to your dashboard to manage products, orders, and settings.
              </p>
              <Link
                href="/vendor"
                className="inline-flex h-11 px-6 rounded-lg bg-[#f97316] text-white text-sm font-bold items-center hover:bg-orange-600 transition-colors"
              >
                Go to Seller Dashboard →
              </Link>
            </div>
          </div>
        );
      }

      // PENDING: waiting screen
      if (vendor.status === "PENDING" || vendor.status === "UNDER_REVIEW" || vendor.status === "SUBMITTED") {
        return (
          <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
            <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
              <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
                <Clock className="text-amber-600" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Application Pending</h2>
              <p className="text-sm text-slate-500 mb-6">
                Your application to become a seller is currently under review. 
                We usually review applications within 48 hours.
              </p>
              <div className="flex gap-3 justify-center">
                <Link
                  href="/account"
                  className="h-11 px-5 rounded-lg border border-slate-300 text-slate-700 text-sm font-bold flex items-center hover:bg-slate-50"
                >
                  My Account
                </Link>
                <a
                  href="mailto:support@isourcemarket.com"
                  className="h-11 px-5 rounded-lg bg-[#f97316] text-white text-sm font-bold flex items-center hover:bg-orange-600"
                >
                  Contact Support
                </a>
              </div>
            </div>
          </div>
        );
      }

      // REJECTED / SUSPENDED: rejection screen
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
          <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <XCircle className="text-red-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Application Not Approved</h2>
            <p className="text-sm text-slate-500 mb-6">
              Unfortunately, your application was not approved at this time. 
              Please contact support for more details.
            </p>
            <a
              href="mailto:support@isourcemarket.com"
              className="inline-flex h-11 px-6 rounded-lg bg-[#f97316] text-white text-sm font-bold items-center hover:bg-orange-600"
            >
              Contact Support
            </a>
          </div>
        </div>
      );
    }
  }

  // No session OR no vendor profile → show application form
  const { default: SellForm } = await import("./SellForm");
  return <SellForm />;
}