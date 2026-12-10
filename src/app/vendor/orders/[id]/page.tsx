import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect, notFound } from "next/navigation";
import { formatNairaShort } from "@/lib/format";
import { Package, MapPin, Truck } from "lucide-react";
import { OrderStatusForm } from "./OrderStatusForm";

export const dynamic = "force-dynamic";

export default async function VendorOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor");

  const { id } = await params;

  const order = await prisma.financeVendorOrder.findUnique({
    where: { id, vendorId: vendor.id },
    include: { delivery: true },
  });

  if (!order) notFound();

  const standardOrder = await prisma.order.findUnique({
    where: { id: order.orderId },
    include: {
      items: {
        where: { vendorId: vendor.id },
        include: { product: { include: { images: { take: 1 } } } }
      }
    }
  });

  if (!standardOrder) notFound();

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-charcoal">Order {order.orderNumber}</h1>
        <p className="text-slate-500 mt-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h2 className="font-bold text-slate-900 flex items-center gap-2"><Package className="h-5 w-5" /> Order Items</h2>
            </div>
            <ul className="divide-y divide-slate-100">
              {standardOrder.items.map((item) => (
                <li key={item.id} className="p-6 flex items-center gap-4">
                  <div className="w-16 h-16 bg-slate-100 rounded-lg overflow-hidden shrink-0">
                    <img src={(item.product.images[0] as any)?.url || "/images/placeholder.svg"} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-900">{item.product.name}</p>
                    <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-bold text-slate-900">{formatNairaShort(item.unitPriceKobo * item.quantity)}</div>
                </li>
              ))}
            </ul>
            <div className="p-6 border-t border-slate-200 bg-slate-50/50 flex justify-between items-center">
              <span className="font-bold text-slate-700">Total Earnings</span>
              <span className="text-lg font-extrabold text-[#f97316]">{formatNairaShort(order.totalKobo)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><MapPin className="h-5 w-5 text-[#f97316]" /> Customer Details</h2>
            <div className="text-sm text-slate-600 space-y-1">
              <p className="font-medium text-slate-900">{standardOrder.shippingFirstName} {standardOrder.shippingLastName}</p>
              <p>{standardOrder.shippingPhone}</p>
              <p>{standardOrder.shippingStreet}</p>
              <p>{standardOrder.shippingCity}, {standardOrder.shippingState}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Truck className="h-5 w-5 text-[#f97316]" /> Fulfillment</h2>
            <OrderStatusForm 
              vendorOrderId={order.id} 
              currentStatus={order.status} 
              currentTracking={order.delivery?.trackingNumber || ""} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}