import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { formatNairaShort } from "@/lib/format";
import { Package, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorOrdersPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor");

  const financeOrders = await prisma.financeVendorOrder.findMany({
    where: { vendorId: vendor.id },
    orderBy: { createdAt: "desc" },
    include: { delivery: true },
  });

  const orderIds = financeOrders.map(o => o.orderId);
  const standardOrders = await prisma.order.findMany({
    where: { id: { in: orderIds } },
    include: {
      items: {
        where: { vendorId: vendor.id },
        include: { product: { include: { images: { take: 1 } } } }
      }
    }
  });

  const orders = financeOrders.map(fo => {
    const standardOrder = standardOrders.find(o => o.id === fo.orderId);
    return {
      ...fo,
      items: standardOrder?.items || []
    };
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-2xl font-extrabold text-charcoal mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Package className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900">No orders yet</h2>
          <p className="text-slate-500 mt-1">When customers buy your products, orders will appear here.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-6 py-4">Order #</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">{o.orderNumber}</td>
                  <td className="px-6 py-4 text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-slate-500">{o.items.length} item(s)</td>
                  <td className="px-6 py-4 font-bold text-slate-900">{formatNairaShort(o.totalKobo)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      o.status === "PENDING" ? "bg-amber-100 text-amber-700" :
                      o.status === "PROCESSING" ? "bg-blue-100 text-blue-700" :
                      o.status === "SHIPPED" ? "bg-indigo-100 text-indigo-700" :
                      o.status === "DELIVERED" ? "bg-emerald-100 text-emerald-700" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/vendor/orders/${o.id}`} className="inline-flex items-center text-[#f97316] font-bold hover:underline">
                      Manage <ChevronRight className="h-4 w-4 ml-1" />
                    </Link>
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