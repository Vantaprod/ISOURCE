import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect, notFound } from "next/navigation";
import { formatNairaShort } from "@/lib/format";
import Link from "next/link";
import { ArrowLeft, Package, MapPin, CheckCircle2, Clock, Truck } from "lucide-react";
import { updateVendorOrderStatus } from "@/app/actions/vendor-orders";

export default async function VendorOrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
  if (!vendor) redirect("/vendor/apply");

  const order = await prisma.financeVendorOrder.findUnique({
    where: { id: resolvedParams.id, vendorId: vendor.id },
    include: {
      order: {
        include: {
          items: {
            include: {
              product: { include: { images: true } }
            }
          }
        }
      }
    }
  });

  if (!order) notFound();

  const statusOptions = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <Link href="/vendor/orders" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Order #{order.orderNumber}</h1>
          <p className="text-slate-500 mt-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
          <span className="text-sm text-slate-500 font-medium">Total: </span>
          <span className="text-lg font-bold text-[#f97316]">{formatNairaShort(order.subtotalKobo)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
              <Package className="h-5 w-5 text-[#f97316]" />
              <h2 className="text-lg font-bold text-slate-900">Items to Fulfill</h2>
            </div>

            <ul className="divide-y divide-slate-100">
              {order.order.items.map((item) => (
                <li key={item.id} className="py-4 flex gap-4">
                  <div className="relative w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                    {item.product.images[0] && (
                      <img src={(item.product.images[0] as any)?.url || item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-900">{item.product.name}</p>
                    <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">{formatNairaShort(item.unitPriceKobo)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Update Status</h2>
            <div className="space-y-2">
              {statusOptions.map((status) => (
                <form key={status} action={async () => {
                  "use server";
                  await updateVendorOrderStatus(order.id, status);
                }}>
                  <button 
                    type="submit"
                    disabled={order.status === status}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-bold transition-colors ${
                      order.status === status 
                        ? "bg-[#f97316]/10 text-[#f97316] border border-[#f97316]" 
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-transparent"
                    }`}
                  >
                    {status}
                    {order.status === status && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                </form>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}