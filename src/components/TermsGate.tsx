"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { FileText, Check, X } from "lucide-react";

const TERMS_COOKIE = "isource_terms_v1";
const DECLINE_STORAGE_KEY = "isource_terms_declined_session";

const SKIP_PATHS = [
  "/terms",
  "/privacy",
  "/cookies",
  "/login",
  "/register",
  "/admin-login",
  "/vendor/sign-in",
];

function setTermsCookie(value: string) {
  const expires = new Date(
    Date.now() + 365 * 24 * 60 * 60 * 1000
  ).toUTCString();
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const domainPart = host.endsWith("isourcemarket.com")
    ? "; domain=.isourcemarket.com"
    : "";
  document.cookie = `${TERMS_COOKIE}=${value}; expires=${expires}; path=/${domainPart}; samesite=lax`;
}

function getTermsCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${TERMS_COOKIE}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

function shouldSkipPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return SKIP_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

export function TermsGate() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(false);
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    setMounted(true);

    const cookieVal = getTermsCookie();

    // Already accepted → never show modal
    if (cookieVal === "accepted") {
      setShow(false);
      return;
    }

    // Admin pages: skip (internal staff)
    if (pathname?.startsWith("/admin")) {
      setShow(false);
      return;
    }

    // Skip legal & auth pages so users can read / sign in first
    if (shouldSkipPath(pathname)) {
      setShow(false);
      return;
    }

    // If user already declined in this browser session, don't nag
    try {
      if (sessionStorage.getItem(DECLINE_STORAGE_KEY) === "1") {
        setShow(false);
        setDeclined(true);
        return;
      }
    } catch {
      // ignore storage errors
    }

    setShow(true);
    setDeclined(cookieVal === "declined");
  }, [pathname]);

  if (!mounted || !show) return null;

  function accept() {
    setTermsCookie("accepted");
    try {
      sessionStorage.removeItem(DECLINE_STORAGE_KEY);
    } catch {}
    setDeclined(false);
    setShow(false);
  }

  function decline() {
    setTermsCookie("declined");
    try {
      sessionStorage.setItem(DECLINE_STORAGE_KEY, "1");
    } catch {}
    setDeclined(true);
    setShow(false);
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-modal-title"
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 bg-orange-100 text-[#f97316] rounded-full flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="terms-modal-title"
                className="text-xl font-extrabold text-slate-900"
              >
                Terms &amp; Conditions
              </h2>
              <p className="text-sm text-slate-500">
                Please review and accept to use Isource
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="text-sm text-slate-700 space-y-4 leading-relaxed">
            <p>
              <strong>Welcome to Isource Marketplace.</strong> Before you shop or
              sell on Isource, please review and accept our Terms &amp;
              Conditions.
            </p>

            <div>
              <h3 className="font-bold text-slate-900 mb-1">
                1. Platform Role
              </h3>
              <p>
                Isource connects buyers and sellers. We are not the manufacturer
                or direct seller of products listed on the platform.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-1">
                2. Buyer Responsibilities
              </h3>
              <p>
                You agree to provide accurate information for orders, pay for
                items as described, and respect seller policies. Checkout
                requires acceptance of these terms.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-1">
                3. Vendor Responsibilities
              </h3>
              <p>
                Vendors are solely responsible for product accuracy, order
                fulfilment, warranty, and compliance with all laws. Listing
                products requires acceptance of these terms.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-1">
                4. Payments &amp; Refunds
              </h3>
              <p>
                All payments are processed securely via our payment partners.
                Refunds are handled per our Returns Policy.
              </p>
            </div>

            <p className="text-xs text-slate-500 pt-2">
              <Link
                href="/terms"
                target="_blank"
                className="text-[#f97316] hover:underline font-semibold"
              >
                Read the full Terms &amp; Conditions →
              </Link>
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={decline}
              className="flex-1 h-11 border border-slate-300 bg-white text-slate-700 rounded-lg font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
            >
              <X className="h-4 w-4" /> Decline
            </button>
            <button
              type="button"
              onClick={accept}
              className="flex-1 h-11 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
            >
              <Check className="h-4 w-4" /> Accept &amp; Continue
            </button>
          </div>
          <p className="text-xs text-slate-500 text-center mt-3">
            You must accept the Terms &amp; Conditions to checkout or sell on
            Isource.
          </p>
        </div>
      </div>
    </div>
  );
}