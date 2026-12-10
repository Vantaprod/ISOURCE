import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { formatNairaShort } from "@/lib/format";
import { RotateCcw, Package } from "lucide-react";
import { RefundRequestForm } from "./RefundRequestForm";
import { RefreshButton } from "./RefreshButton";

export const dynamic = "force-dynamic";

export default async function CustomerRefundsPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  // Include DELIVERED + SHIPPED orders so customers can request refunds
  // on items that are on the way (e.g. damaged in transit, wrong item)
  const orders = await prisma.order.findMany({
    where: { 
      userId: session.userId, 
      status: { in: ["DELIVERED", "SHIPPED"] } 
    },
    orderBy: { createdAt: "desc" },
    include: {
      items: { include: { product: { include: { images: { take: 1 } } } } },
      refunds: true
    }
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <RotateCcw className="h-6 w-6 text-[#f97316]" /> Returns &amp; Refunds
          </h1>
          <p className="text-slate-500 mt-1">Request a refund for any delivered or shipped order.</p>
        </div>
        <RefreshButton />
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Package className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900">No eligible orders</h2>
          <p className="text-slate-500 mt-1">
            You don&apos;t have any delivered or shipped orders that can be refunded right now.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const alreadyRefunded = order.refunds.some(r => r.status !== "REJECTED");
            return (
              <div key={order.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Order Number</p>
                    <p className="font-bold text-slate-900">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Status</p>
                    <p className="font-bold text-slate-900">{order.status}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Total Paid</p>
                    <p className="font-bold text-[#f97316]">{formatNairaShort(order.totalKobo)}</p>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex gap-4 overflow-x-auto pb-4">
                    {order.items.map(item => (
                      <div key={item.id} className="flex items-center gap-3 min-w-[250px] bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <div className="w-12 h-12 bg-white rounded border border-slate-200 overflow-hidden shrink-0">
                           <img src={(item.product?.images[0] as any)?.url || "/images/placeholder.svg"} className="w-full h-full object-cover" alt="Product" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 line-clamp-1">{item.productName}</p>
                          <p className="text-xs text-slate-500">Qty: {item.qty}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {alreadyRefunded ? (
                    <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 font-medium">
                      A refund request has already been submitted for this order.
                    </div>
                  ) : (
                    <RefundRequestForm orderId={order.id} maxAmountKobo={Number(order.totalKobo)} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}