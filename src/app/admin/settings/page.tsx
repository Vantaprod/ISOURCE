export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import {
  CheckCircle2,
  Settings,
  Mail,
  Globe,
  ShieldCheck,
  CreditCard,
  Store,
} from "lucide-react";
import { updateSiteSettings } from "./actions";
import { getPaymentSettings } from "@/lib/payment-settings";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/admin-login");

  const resolved = await searchParams;
  const saved = resolved.saved === "1";

  const [settings, paymentSettings] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "singleton" } }),
    getPaymentSettings(),
  ]);

  const resendConfigured = Boolean(process.env.RESEND_API_KEY);

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal flex items-center gap-2">
          <Settings className="h-6 w-6 text-[#f97316]" /> Admin Settings
        </h1>
        <p className="text-sm text-muted mt-1">
          Platform configuration, payment methods, email status, and storefront
          content.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-success/20 bg-success/10 px-4 py-3 text-sm font-medium text-success">
          <CheckCircle2 className="h-4 w-4" /> Settings saved successfully.
        </div>
      )}

      {/* System status */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted mb-2">
            <Mail className="h-4 w-4 text-primary" /> Email / Resend
          </div>
          <p
            className={`text-lg font-extrabold ${
              resendConfigured ? "text-success" : "text-warning"
            }`}
          >
            {resendConfigured ? "Configured" : "Not configured"}
          </p>
          <p className="text-xs text-muted mt-1">
            {resendConfigured
              ? "RESEND_API_KEY is set."
              : "Add RESEND_API_KEY to enable seller emails."}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted mb-2">
            <Globe className="h-4 w-4 text-primary" /> App URL
          </div>
          <p className="text-sm font-semibold text-charcoal break-all">
            {process.env.NEXT_PUBLIC_APP_URL ||
              process.env.NEXT_PUBLIC_SITE_URL ||
              "Not set (defaults to https://isource.ng)"}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted mb-2">
            <ShieldCheck className="h-4 w-4 text-primary" /> Admin Account
          </div>
          <p className="text-sm font-semibold text-charcoal">{session.email}</p>
          <p className="text-xs text-muted mt-1">Role: {session.role}</p>
        </div>
      </div>

      <form
        action={updateSiteSettings}
        className="rounded-xl border border-border bg-white p-6 space-y-6"
      >
        {/* Payment Methods */}
        <div>
          <h2 className="font-bold text-charcoal flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-[#f97316]" /> Payment Methods
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Activate or disable checkout payment options. Changes take effect
            immediately on the storefront checkout.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Pay Now (Online) */}
          <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 cursor-pointer hover:border-[#f97316]/50 transition-colors">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#f97316] shrink-0">
                <CreditCard className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-charcoal">
                  Pay Now (Online via Paystack)
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Customers pay online securely via Paystack before pickup or
                  delivery.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <input
                type="checkbox"
                name="payNowEnabled"
                defaultChecked={paymentSettings.payNowEnabled}
                className="h-5 w-5 accent-[#f97316] cursor-pointer"
              />
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                  paymentSettings.payNowEnabled
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {paymentSettings.payNowEnabled ? "Active" : "Disabled"}
              </span>
            </div>
          </label>

          {/* Pay on Pickup (Cash/Transfer) */}
          <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 cursor-pointer hover:border-[#f97316]/50 transition-colors">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#f97316] shrink-0">
                <Store className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-charcoal">
                  Pay on Pickup (Cash/Transfer)
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Customers pay when they arrive at the vendor pickup station.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <input
                type="checkbox"
                name="payOnPickupEnabled"
                defaultChecked={paymentSettings.payOnPickupEnabled}
                className="h-5 w-5 accent-[#f97316] cursor-pointer"
              />
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                  paymentSettings.payOnPickupEnabled
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {paymentSettings.payOnPickupEnabled ? "Active" : "Coming Soon"}
              </span>
            </div>
          </label>
        </div>

        <div className="border-t border-border pt-6">
          <h2 className="font-bold text-charcoal">
            Storefront & Site Content
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Updates the <code>SiteSetting</code> singleton record used across
            the storefront.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Field
            label="Hero Image URL"
            name="heroImageUrl"
            defaultValue={settings?.heroImageUrl || ""}
            placeholder="https://res.cloudinary.com/..."
          />
          <Field
            label="Bundle Image URL"
            name="bundleImageUrl"
            defaultValue={settings?.bundleImageUrl || ""}
            placeholder="https://res.cloudinary.com/..."
          />
          <Field
            label="Help Image URL"
            name="helpImageUrl"
            defaultValue={settings?.helpImageUrl || ""}
            placeholder="https://res.cloudinary.com/..."
          />
          <Field
            label="Account Banner Link"
            name="accountBannerLink"
            defaultValue={settings?.accountBannerLink || ""}
            placeholder="/categories"
          />
          <Field
            label="Account Banner Title"
            name="accountBannerTitle"
            defaultValue={settings?.accountBannerTitle || ""}
            placeholder="Welcome to Isource"
          />
          <Field
            label="Account Banner Subtitle"
            name="accountBannerSubtitle"
            defaultValue={settings?.accountBannerSubtitle || ""}
            placeholder="Shop trusted sellers nationwide"
          />
          <div className="md:col-span-2">
            <Field
              label="Account Banner Image URL"
              name="accountBannerImageUrl"
              defaultValue={settings?.accountBannerImageUrl || ""}
              placeholder="https://res.cloudinary.com/..."
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-muted mb-1">
        {label}
      </label>
      <input
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full h-10 border border-border rounded-lg px-3 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
    </div>
  );
}