import Link from "next/link";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatNairaShort } from "@/lib/format";
import { Plus, Package, ShieldCheck, Clock, XCircle } from "lucide-react";
import { ProductActions } from "./ProductActions";
import { redirect } from "next/navigation";
import Image from "next/image";

export default async function VendorProductsPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor/apply");

  const products = await prisma.product.findMany({
    where: { vendorId: vendor.id },
    orderBy: { createdAt: "desc" },
    include: { images: true },
  });

  // Pull the latest "Product Under Review" notifications to derive the reason inline.
  const reviewNotifications = await prisma.notification.findMany({
    where: { userId: session.userId, title: "Product Under Review" },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { message: true },
  });

  // Map SKU -> issue reason (first occurrence wins = latest notification)
  const reasonBySku = new Map<string, string>();
  for (const note of reviewNotifications) {
    const skuMatch = note.message.match(/\(SKU: (.+?)\)/);
    const issuesIdx = note.message.indexOf("Issues:");
    if (skuMatch && issuesIdx >= 0) {
      const sku = skuMatch[1].trim();
      if (!reasonBySku.has(sku)) {
        reasonBySku.set(sku, note.message.slice(issuesIdx + "Issues:".length).trim());
      }
    }
  }

  const getStatusBadge = (status: string, sku: string) => {
    switch (status) {
      case "APPROVED":
      case "ACTIVE":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
            <ShieldCheck className="w-3 h-3" /> Live
          </span>
        );
      case "PENDING": {
        const reason = reasonBySku.get(sku);
        return (
          <div className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 w-fit">
              <Clock className="w-3 h-3" /> Under Review
            </span>
            {reason ? (
              <span
                className="text-xs text-amber-700 max-w-[220px] leading-snug line-clamp-2"
                title={reason}
              >
                {reason}
              </span>
            ) : (
              <span className="text-xs text-slate-500 leading-snug">
                Check notifications for details.
              </span>
            )}
          </div>
        );
      }
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Products</h1>
          <p className="text-slate-500 mt-1">
            Manage your store inventory and track approval statuses.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/vendor/products/bulk"
            className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2"
          >
            <Package className="h-4 w-4" /> Add Wholesale
          </Link>
          <Link
            href="/vendor/products/new"
            className="px-4 py-2 bg-[#f97316] rounded-lg text-sm font-medium text-white hover:bg-orange-600 transition-colors shadow-sm flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Add Single Product
          </Link>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No products yet</h3>
          <p className="text-slate-500 mt-1 mb-6">
            Create your first listing to start selling on Isource.
          </p>
          <Link
            href="/vendor/products/new"
            className="px-4 py-2 bg-[#f97316] rounded-lg text-sm font-medium text-white hover:bg-orange-600 transition-colors shadow-sm inline-flex items-center gap-2"
          >
            Create your first listing
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-visible shadow-sm">
          <div className="overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Inventory</th>
                  <th className="px-6 py-4 font-semibold">Price</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden relative shrink-0">
                          {product.images && product.images.length > 0 ? (
                            <Image
                              src={product.images[0].url}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <Package className="w-6 h-6 text-slate-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 line-clamp-1">{product.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">SKU: {product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(product.approvalStatus, product.sku)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-sm font-medium ${product.stock > 0 ? "text-slate-700" : "text-red-600"}`}
                      >
                        {product.stock} in stock
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {formatNairaShort(product.priceKobo)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <ProductActions productId={product.id} status={product.approvalStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}