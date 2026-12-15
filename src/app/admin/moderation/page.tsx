import { prisma } from "@/lib/prisma";
import { formatNairaShort } from "@/lib/format";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  BarChart3,
} from "lucide-react";
import { ModerationActions } from "./ModerationActions";

export const dynamic = "force-dynamic";

export default async function AdminModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentTab = resolvedParams.tab || "pending";

  const statusFilter =
    currentTab === "pending"
      ? "PENDING"
      : currentTab === "live"
        ? "APPROVED"
        : "REJECTED";

  const products = await prisma.product.findMany({
    where: { approvalStatus: statusFilter },
    include: { images: true, vendor: true, category: true },
    orderBy: { createdAt: "desc" },
  });

  const pendingCount = await prisma.product.count({
    where: { approvalStatus: "PENDING" },
  });

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <ShieldAlert className="h-8 w-8 text-[#f97316]" />
            Product Moderation
          </h1>
          <p className="text-slate-500 mt-1">
            Review, approve, and manage all marketplace products.
          </p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
          <span className="text-sm text-slate-500 font-medium">
            Pending Action:{" "}
          </span>
          <span className="text-lg font-bold text-[#f97316]">
            {pendingCount}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-px">
        <Link
          href="?tab=pending"
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            currentTab === "pending"
              ? "bg-white border border-b-0 border-slate-200 text-[#f97316]"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Pending Review
        </Link>
        <Link
          href="?tab=live"
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            currentTab === "live"
              ? "bg-white border border-b-0 border-slate-200 text-[#f97316]"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Live Products
        </Link>
        <Link
          href="?tab=rejected"
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            currentTab === "rejected"
              ? "bg-white border border-b-0 border-slate-200 text-[#f97316]"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Rejected
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
          <CheckCircle2 className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900">
            No products here
          </h3>
          <p className="text-slate-500 mt-2">
            There are no {currentTab} products to display.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col md:flex-row"
            >
              <div className="w-full md:w-64 h-48 md:h-auto bg-slate-100 relative shrink-0">
                {product.images && product.images.length > 0 ? (
                  <Image
                    src={product.images[0].url}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-300">
                    <Package className="h-12 w-12" />
                  </div>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {product.name}
                      </h2>
                      <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                        Vendor:{" "}
                        <span className="font-medium text-slate-700">
                          {product.vendor?.name || "Unknown"}
                        </span>
                        <span className="text-slate-300">•</span>
                        Category:{" "}
                        <span className="font-medium text-slate-700">
                          {product.category?.name || "Unknown"}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">
                        {formatNairaShort(product.priceKobo)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mt-4 line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/moderation/${product.id}`}
                      className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg"
                    >
                      <BarChart3 className="h-4 w-4" /> Product Insights
                    </Link>
                  </div>

                  {currentTab === "pending" && (
                    <ModerationActions
                      productId={product.id}
                      vendorId={product.vendorId}
                    />
                  )}
                  {currentTab === "live" && (
                    <span className="flex items-center gap-1 text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg">
                      <CheckCircle2 className="h-4 w-4" /> Live
                    </span>
                  )}
                  {currentTab === "rejected" && (
                    <span className="flex items-center gap-1 text-sm font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">
                      <XCircle className="h-4 w-4" /> Rejected
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}