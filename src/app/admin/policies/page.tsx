export const dynamic = "force-dynamic";

import { FileText, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { getAllPolicies } from "@/lib/policies";
import PolicyEditor from "./PolicyEditor";

export default async function AdminPoliciesPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/admin-login");

  const policies = await getAllPolicies();

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal flex items-center gap-2">
          <FileText className="h-6 w-6 text-[#f97316]" /> Policies & Legal Pages
        </h1>
        <p className="text-sm text-muted mt-1">
          Edit and publish Terms, Privacy, Cookies, and platform policies. Changes go live immediately.
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-charcoal">
        <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
        <span>
          The Terms & Conditions shown in the first-visit acceptance modal also read from this page.
        </span>
      </div>

      <div className="space-y-4">
        {policies.map((policy) => (
          <PolicyEditor key={policy.slug} policy={policy} />
        ))}
      </div>
    </div>
  );
}