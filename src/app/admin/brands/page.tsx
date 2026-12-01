import { prisma } from "@/lib/prisma";
import { approveBrand, rejectBrand } from "./actions";
import { CheckCircle2, XCircle, FileText, ShieldCheck, ExternalLink } from "lucide-react";
import Link from "next/link";

export default async function AdminBrandsPage() {
  const pendingBrands = await prisma.brand.findMany({
    where: { status: "PENDING" },
    include: { vendor: true },
    orderBy: { createdAt: "asc" }
  });

  const approvedBrands = await prisma.brand.count({ where: { status: "APPROVED" } });

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-[#f97316]" />
            Brand Moderation
          </h1>
          <p className="text-slate-500 mt-1">Review brand registrations and Letters of Authorization (LOA).</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
          <span className="text-sm text-slate-500 font-medium">Pending Review: </span>
          <span className="text-lg font-bold text-[#f97316]">{pendingBrands.length}</span>
        </div>
      </div>

      {pendingBrands.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
          <CheckCircle2 className="h-16 w-16 text-emerald-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900">All caught up!</h3>
          <p className="text-slate-500 mt-2">There are no pending brand registrations right now.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {pendingBrands.map((brand) => (
            <div key={brand.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row gap-6">
              
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{brand.name}</h2>
                  <p className="text-sm text-slate-500">Vendor: {brand.vendor.storeName}</p>
                  <p className="text-xs text-slate-400 mt-1">Submitted: {new Date(brand.createdAt).toLocaleDateString()}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <a 
                    href={brand.loaUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <FileText className="h-4 w-4" /> View Letter of Authorization <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-2">Product Images</p>
                  <div className="flex gap-2 overflow-x-auto">
                    {brand.productImages.map((img, i) => (
                      <img key={i} src={img} alt="Product" className="w-20 h-20 object-cover rounded-lg border border-slate-200" />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center gap-3 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                <form action={async () => { "use server"; await approveBrand(brand.id); }}>
                  <button type="submit" className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-600 transition-colors">
                    <CheckCircle2 className="h-5 w-5" /> Approve Brand
                  </button>
                </form>
                <form action={async () => { "use server"; await rejectBrand(brand.id); }}>
                  <button type="submit" className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors">
                    <XCircle className="h-5 w-5" /> Reject
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}