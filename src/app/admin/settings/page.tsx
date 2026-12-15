export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { CheckCircle2, Settings, Mail, Globe, ShieldCheck } from "lucide-react";
import { updateSiteSettings } from "./actions";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/admin-login");

  const resolved = await searchParams;
  const saved = resolved.saved === "1";

  const settings = await prisma.siteSetting.findUnique({
    where: { id: "singleton" },
  });

  const resendConfigured = Boolean(process.env.RESEND_API_KEY);

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal flex items-center gap-2">
          <Settings className="h-6 w-6 text-[#f97316]" /> Admin Settings
        </h1>
        <p className="text-sm text-muted mt-1">
          Platform configuration, email status, and storefront content.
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
          <p className={`text-lg font-extrabold ${resendConfigured ? "text-success" : "text-warning"}`}>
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

      {/* Site settings form */}
      <form action={updateSiteSettings} className="rounded-xl border border-border bg-white p-6 space-y-5">
        <div>
          <h2 className="font-bold text-charcoal">Storefront & Site Content</h2>
          <p className="text-xs text-muted mt-0.5">
            Updates the `SiteSetting` singleton record used across the storefront.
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