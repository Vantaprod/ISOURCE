export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { formatNairaShort } from "@/lib/format";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Store,
  ExternalLink,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Wallet,
  Users,
  Activity,
  ShieldAlert,
  Megaphone,
} from "lucide-react";
import { ModerationActions } from "../../moderation/ModerationActions";
import { buildSellerIssues } from "@/lib/seller-monitor";
import { SellerMonitorPanel } from "./SellerMonitorPanel";

export default async function AdminVendorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const vendor = await prisma.vendor.findUnique({
    where: { id },
    include: {
      user: true,
      _count: { select: { storeFollowers: true } },
    },
  });

  if (!vendor) notFound();

  const [products, ledgerAgg, payouts] = await Promise.all([
    prisma.product.findMany({
      where: { vendorId: id },
      include: { images: true, category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vendorLedgerEntry.aggregate({
      where: { vendorId: id },
      _sum: { amountKobo: true },
    }),
    prisma.payout.findMany({
      where: { vendorId: id },
      take: 5,
    }),
  ]);

  const totalProducts = products.length;
  const liveProducts = products.filter(
    (p) => p.approvalStatus === "APPROVED"
  ).length;
  const pendingProducts = products.filter(
    (p) => p.approvalStatus === "PENDING"
  ).length;
  const outOfStockLive = products.filter(
    (p) => p.approvalStatus === "APPROVED" && p.stock <= 0
  ).length;

  const ledgerBalanceKobo = ledgerAgg._sum.amountKobo || 0;

  const issues = buildSellerIssues({
    vendor: {
      id: vendor.id,
      name: vendor.name,
      slug: vendor.slug,
      status: vendor.status,
      logoUrl: vendor.logoUrl,
      description: vendor.description,
      afterSalesPhone: vendor.afterSalesPhone,
    },
    user: {
      name: vendor.user.name,
      email: vendor.user.email,
      lastLoginAt: vendor.user.lastLoginAt,
    },
    stats: {
      totalProducts,
      liveProducts,
      pendingProducts,
      outOfStockLive,
    },
  });

  const lastLoginText = vendor.user.lastLoginAt
    ? new Date(vendor.user.lastLoginAt).toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Never";

  const isActive =
    vendor.user.lastLoginAt &&
    Date.now() - new Date(vendor.user.lastLoginAt).getTime() <
      30 * 24 * 60 * 60 * 1000;

  const statusColor =
    vendor.status === "APPROVED"
      ? "bg-success/10 text-success"
      : vendor.status === "SUSPENDED" ||
          vendor.status === "REJECTED" ||
          vendor.status === "CLOSED"
        ? "bg-danger/10 text-danger"
        : "bg-warning/10 text-warning";

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Back */}
      <Link
        href="/admin/vendors"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-charcoal"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Vendors
      </Link>

      {/* Header Card */}
      <div className="rounded-xl border border-border bg-white p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-xl bg-surface border border-border overflow-hidden relative shrink-0 flex items-center justify-center">
              {vendor.logoUrl ? (
                <Image
                  src={vendor.logoUrl}
                  alt={vendor.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <Store className="h-7 w-7 text-muted" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-charcoal">
                {vendor.name}
              </h1>
              <p className="text-sm text-muted mt-1">
                Owner: {vendor.user.name || "Unnamed"} · {vendor.user.email}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${statusColor}`}
                >
                  {vendor.status}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    isActive
                      ? "bg-success/10 text-success"
                      : "bg-surface text-muted"
                  }`}
                >
                  {isActive ? "Active (30d)" : "Inactive 30d+"}
                </span>
                <span className="text-[10px] text-muted">
                  Last login: {lastLoginText}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/store/${vendor.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border border-border bg-white text-charcoal hover:bg-surface transition-colors"
            >
              <ExternalLink className="h-4 w-4" /> View Public Store
            </Link>
            <Link
              href={`/admin/vendors`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border border-border bg-white text-charcoal hover:bg-surface transition-colors"
            >
              All Vendors
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <MiniStat
          icon={Package}
          label="Total Products"
          value={totalProducts}
        />
        <MiniStat icon={CheckCircle2} label="Live" value={liveProducts} />
        <MiniStat icon={Clock} label="Pending" value={pendingProducts} />
        <MiniStat
          icon={XCircle}
          label="Out of Stock (Live)"
          value={outOfStockLive}
        />
        <MiniStat
          icon={Users}
          label="Followers"
          value={vendor._count.storeFollowers}
        />
        <MiniStat
          icon={Wallet}
          label="Ledger Balance"
          value={formatNairaShort(ledgerBalanceKobo)}
        />
      </div>

      {/* Automated Monitoring */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-charcoal flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-primary" /> Automated
              Monitoring & Drafted Messages
            </h2>
            <p className="text-xs text-muted mt-0.5">
              System checks store activity, products, and profile health. Review
              drafted messages and click Approve & Send to notify the seller via
              email + Isource inbox.
            </p>
          </div>
        </div>
        <SellerMonitorPanel vendorId={vendor.id} issues={issues} />
      </div>

      {/* Ads placeholder until model verified */}
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-charcoal text-sm flex items-center gap-2">
            <Megaphone size={16} className="text-primary" /> Vendor Ads &
            Campaigns
          </h2>
          <Link
            href="/admin/advertising/campaigns"
            className="text-xs text-primary hover:underline"
          >
            Open Advertising →
          </Link>
        </div>
        <div className="p-6 text-sm text-muted">
          Vendor-specific ad campaigns list will appear here once the ad model
          query is wired (send the Step 0 schema output and I’ll add the exact
          query).
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-charcoal text-sm flex items-center gap-2">
            <Package size={16} className="text-primary" /> All Products (
            {products.length})
          </h2>
        </div>

        {products.length === 0 ? (
          <div className="p-10 text-center text-muted text-sm">
            This seller has not listed any products yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-muted text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-surface/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded border border-border overflow-hidden relative bg-surface shrink-0">
                          {p.images?.[0]?.url ? (
                            <Image
                              src={p.images[0].url}
                              alt={p.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <Package className="h-4 w-4 text-muted absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/product/${p.slug}`}
                            target="_blank"
                            className="font-medium text-charcoal hover:text-primary line-clamp-1"
                          >
                            {p.name}
                          </Link>
                          <p className="text-xs text-muted">SKU: {p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {p.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-charcoal">
                      {formatNairaShort(p.priceKobo)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          p.stock > 0
                            ? "text-charcoal"
                            : "text-danger font-semibold"
                        }
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.approvalStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        {p.approvalStatus === "PENDING" ? (
                          <ModerationActions
                            productId={p.id}
                            vendorId={p.vendorId}
                          />
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payouts */}
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-charcoal text-sm flex items-center gap-2">
            <Wallet size={16} className="text-primary" /> Recent Payouts
          </h2>
          <Link
            href="/admin/payouts"
            className="text-xs text-primary hover:underline"
          >
            View all →
          </Link>
        </div>
        {payouts.length === 0 ? (
          <div className="p-6 text-sm text-muted">No payouts recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-muted text-xs uppercase font-bold">
                <tr>
                  <th className="px-4 py-2">Amount</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payouts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-semibold text-charcoal">
                      {formatNairaShort(p.amountKobo)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-surface text-charcoal">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {p.method || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <div className="flex items-center gap-2 text-muted text-[10px] uppercase font-bold tracking-wider mb-1">
        <Icon size={13} className="text-primary" />
        {label}
      </div>
      <p className="text-xl font-extrabold text-charcoal">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "APPROVED")
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-success/10 text-success px-2 py-0.5 rounded">
        <CheckCircle2 className="h-3 w-3" /> Live
      </span>
    );
  if (status === "PENDING")
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-warning/10 text-warning px-2 py-0.5 rounded">
        <Clock className="h-3 w-3" /> Under Review
      </span>
    );
  if (status === "REJECTED")
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-danger/10 text-danger px-2 py-0.5 rounded">
        <XCircle className="h-3 w-3" /> Rejected
      </span>
    );
  return (
    <span className="text-[10px] font-bold bg-surface text-muted px-2 py-0.5 rounded">
      {status}
    </span>
  );
}