import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, ShieldCheck, Clock, XCircle, CheckCircle2 } from "lucide-react";

export default async function VendorBrandsPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor/apply");

  const brands = await prisma.brand.findMany({
    where: { vendorId: vendor.id },
    orderBy: { createdAt: "desc" }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED": return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700"><CheckCircle2 className="w-3 h-3"/> Approved</span>;
      case "PENDING": return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700"><Clock className="w-3 h-3"/> Under Review</span>;
      case "REJECTED": return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700"><XCircle className="w-3 h-3"/> Rejected</span>;
      default: return null;
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-[#f97316]" />
            My Brands
          </h1>
          <p className="text-slate-500 mt-1">Manage your brand registrations and authorizations.</p>
        </div>
        <Link 
          href="/vendor/brands/register" 
          className="px-4 py-2 bg-[#f97316] rounded-lg text-sm font-medium text-white hover:bg-orange-600 transition-colors shadow-sm flex items-center gap-2 w-fit"
        >
          <Plus className="h-4 w-4" /> Register New Brand
        </Link>
      </div>

      {brands.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <ShieldCheck className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900">No brands registered</h3>
          <p className="text-slate-500 mt-1 mb-6">You need an approved brand to sell branded products. If you sell generic items, you can use "Generic" in the product form.</p>
          <Link href="/vendor/brands/register" className="px-4 py-2 bg-[#f97316] rounded-lg text-sm font-medium text-white hover:bg-orange-600 transition-colors">
            Register your first brand
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="px-6 py-4 font-semibold">Brand Name</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Date Submitted</th>
                <th className="px-6 py-4 font-semibold text-right">Documents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {brands.map((brand) => (
                <tr key={brand.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900">{brand.name}</td>
                  <td className="px-6 py-4">{getStatusBadge(brand.status)}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{new Date(brand.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <a href={brand.loaUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">
                      View LOA
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}