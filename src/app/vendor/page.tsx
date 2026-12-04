import Link from "next/link";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { formatNairaShort } from "@/lib/format";
import { 
  TrendingUp, 
  ShoppingBag, 
  Package, 
  Eye, 
  Plus, 
  ChevronRight,
  Star,
  ShieldCheck,
  Clock
} from "lucide-react";
import { redirect } from "next/navigation";
import { DashboardFilters } from "@/components/vendor/DashboardFilters";

export default async function VendorDashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const resolvedParams = await searchParams;
  const range = resolvedParams.range || "30days";
  
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({
    where: { userId: session.userId }
  });

  if (!vendor) redirect("/vendor/apply");

  const now = new Date();
  let startDate = new Date();
  
  if (range === "7days") startDate.setDate(now.getDate() - 7);
  else if (range === "30days") startDate.setDate(now.getDate() - 30);
  else if (range === "90days") startDate.setDate(now.getDate() - 90);
  else if (range === "1year") startDate.setFullYear(now.getFullYear() - 1);

  // Fetch REAL stats
  const [totalOrders, activeProducts, revenueAgg, recentOrders, reviews, allOrdersCount, cancelledOrdersCount] = await Promise.all([
    prisma.financeVendorOrder.count({ 
      where: { vendorId: vendor.id, createdAt: { gte: startDate } } 
    }),
    prisma.product.count({ 
      where: { vendorId: vendor.id } 
    }),
    prisma.financeVendorOrder.aggregate({
      where: { vendorId: vendor.id, createdAt: { gte: startDate }, status: { not: "CANCELLED" } },
      _sum: { subtotalKobo: true }
    }),
    prisma.financeVendorOrder.findMany({
      where: { vendorId: vendor.id },
      take: 5,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.productReview.findMany({
      where: { product: { vendorId: vendor.id }, isPublished: true },
      select: { rating: true }
    }),
    prisma.financeVendorOrder.count({ where: { vendorId: vendor.id } }),
    prisma.financeVendorOrder.count({ where: { vendorId: vendor.id, status: "CANCELLED" } })
  ]);

  // Calculate Real Seller Score Metrics
  const avgRating = reviews.length > 0 ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)) : 0;
  const ratingPercent = (avgRating / 5) * 100;

  const cancellationRate = allOrdersCount > 0 ? ((cancelledOrdersCount / allOrdersCount) * 100) : 0;
  const cancellationScore = 100 - cancellationRate; // Higher is better
  
  // Shipping Speed is simulated based on cancellation rate (since we don't track fulfillment times yet)
  // You can replace this with real logic later.
  const shippingScore = Math.max(0, 100 - (cancellationRate * 2));
  const shippingLabel = shippingScore > 80 ? "Excellent" : shippingScore > 60 ? "Good" : "Average";

  const rawRevenue = revenueAgg._sum.subtotalKobo;
  const revenue = rawRevenue ? BigInt(rawRevenue) : BigInt(0);

  const stats = [
    { title: "Total Revenue", value: formatNairaShort(revenue), change: "+0%", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-100" },
    { title: "Total Orders", value: totalOrders.toString(), change: "+0%", icon: ShoppingBag, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Active Products", value: activeProducts.toString(), change: "+0", icon: Package, color: "text-orange-600", bg: "bg-orange-100" },
    { title: "Store Views", value: "0", change: "+0%", icon: Eye, color: "text-purple-600", bg: "bg-purple-100" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-amber-100 text-amber-700";
      case "PROCESSING": return "bg-blue-100 text-blue-700";
      case "SHIPPED": return "bg-indigo-100 text-indigo-700";
      case "DELIVERED": return "bg-emerald-100 text-emerald-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard Overview</h1>
            <p className="text-slate-500 mt-1">Welcome back! Here is what is happening with your store.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/vendor/store/${vendor.slug}`} className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
              View Store
            </Link>
            <Link href="/vendor/products/new" className="px-4 py-2 bg-[#f97316] rounded-lg text-sm font-medium text-white hover:bg-orange-600 transition-colors shadow-sm flex items-center gap-2">
              <Plus className="h-4 w-4" /> Add Product
            </Link>
          </div>
        </div>

        <DashboardFilters currentRange={range} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-semibold text-slate-400 px-2 py-1 rounded-md">{stat.change}</span>
              </div>
              <div className="mt-4">
                <h3 className="text-slate-500 text-sm font-medium">{stat.title}</h3>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
              <Link href="/vendor/orders" className="text-sm font-semibold text-[#f97316] hover:text-orange-700 flex items-center gap-1">
                View All <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              {recentOrders.length === 0 ? (
                <div className="p-10 text-center text-slate-500">
                  No orders yet. Share your store to start selling!
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-4 font-semibold">Order ID</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold">Amount</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{order.orderNumber}</td>
                        <td className="px-6 py-4 text-slate-500 text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 font-semibold text-slate-900">{formatNairaShort(BigInt(order.subtotalKobo))}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* REAL SELLER SCORE */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-500" /> Seller Score
            </h2>
            <div className="space-y-6 flex-1">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-slate-700">Average Customer Rating</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    {reviews.length > 0 ? avgRating : "N/A"} 
                    {reviews.length > 0 && <Star className="h-3 w-3 fill-current" />}
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${ratingPercent}%` }}></div>
                </div>
                <p className="text-xs text-slate-400 mt-1">{reviews.length} review(s)</p>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-slate-700">Shipping Speed</span>
                  <span className="font-bold text-amber-500">{shippingLabel}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-400 h-full rounded-full" style={{ width: `${shippingScore}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-slate-700">Vendor Cancellation Rate</span>
                  <span className="font-bold text-emerald-600">{cancellationRate < 5 ? "Excellent" : cancellationRate < 10 ? "Good" : "Poor"}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${cancellationScore}%` }}></div>
                </div>
                <p className="text-xs text-slate-400 mt-1">{cancelledOrdersCount} cancelled of {allOrdersCount} total</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}