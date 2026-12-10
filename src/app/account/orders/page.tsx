import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { formatNairaShort } from "@/lib/format";
import Link from "next/link";
import { Package, ChevronRight, MapPin, Truck } from "lucide-react";

export default async function CustomerOrdersPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: {
          product: { include: { images: true } }
        }
      }
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-amber-100 text-amber-700";
      case "PROCESSING": return "bg-blue-100 text-blue-700";
      case "SHIPPED": return "bg-indigo-100 text-indigo-700";
      case "DELIVERED": return "bg-emerald-100 text-emerald-700";
      case "CANCELLED": return "bg-red-100 text-red-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Orders</h1>
        <p className="text-slate-500 mt-1">Track your purchases and delivery status.</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-sm">
          <Package className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900">No orders yet</h3>
          <p className="text-slate-500 mt-2">You haven't made any purchases on Isource yet.</p>
          <Link href="/" className="mt-6 inline-block px-6 py-2 bg-[#f97316] text-white rounded-lg font-medium hover:bg-orange-600">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              
              {/* Order Header */}
              <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">Order Number</p>
                  <p className="font-bold text-slate-900">{order.orderNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Date Placed</p>
                  <p className="font-medium text-slate-900">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Total Amount</p>
                  <p className="font-bold text-[#f97316]">{formatNairaShort(order.totalKobo)}</p>
                </div>
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-6 divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                    <div className="relative w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                      {item.product && item.product?.images[0] && (
                        <img src={(item.product?.images[0] as any)?.url || item.product?.images[0]} alt={item.product?.name || "Product Unavailable"} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1">
                      <Link href={`/product/${item.product?.slug || "#"}`} className="font-bold text-slate-900 hover:text-[#f97316] transition-colors line-clamp-1">
                        {item.product?.name || "Product Unavailable"}
                      </Link>
                      <p className="text-sm text-slate-500 mt-1">Qty: {item.qty}</p>
                    </div>
                    <div className="font-semibold text-slate-900">
                      {formatNairaShort(item.unitKobo)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Footer */}
              <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
                {order.status !== "DELIVERED" && order.status !== "CANCELLED" ? (
                  <Link 
                    href={`/track/${order.orderNumber}`} 
                    className="flex items-center gap-2 px-4 py-2 bg-[#f97316] text-white rounded-lg text-sm font-bold hover:bg-orange-600 transition-colors shadow-sm"
                  >
                    <MapPin className="h-4 w-4" /> Track Live Delivery
                  </Link>
                ) : (
                  <button disabled className="flex items-center gap-2 px-4 py-2 bg-slate-200 text-slate-500 rounded-lg text-sm font-bold cursor-not-allowed">
                    <Truck className="h-4 w-4" /> Delivery Completed
                  </button>
                )}
                <Link 
                  href={`/account/orders/${order.id}`} 
                  className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  View Details
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}