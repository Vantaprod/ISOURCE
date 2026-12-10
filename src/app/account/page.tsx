import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Package, Heart, Truck, Wallet } from "lucide-react";
import { formatNairaShort } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AccountDashboardPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const [user, siteSettings] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.userId },
      include: {
        orders: { orderBy: { createdAt: "desc" }, take: 5 },
        _count: {
          select: {
            orders: true,
            wishlist: true, 
          }
        }
      }
    }),
    prisma.siteSetting.findFirst()
  ]);

  if (!user) redirect("/login");

  const firstName = user.name ? user.name.split(" ")[0] : "Shopper";
  const wishlistCount = user._count?.wishlist || 0;
  const ordersCount = user._count?.orders || 0;

  const bannerTitle = siteSettings?.accountBannerTitle || "Shop Smart, Live Better";
  const bannerSubtitle = siteSettings?.accountBannerSubtitle || "Great products. Trusted sellers.";
  const bannerImage = siteSettings?.accountBannerImageUrl;
  const bannerLink = siteSettings?.accountBannerLink || "/";

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row rounded-2xl overflow-hidden mb-8 border border-slate-200">
        
        <div className="bg-[#fdf6ee] p-8 md:p-12 md:w-2/3 flex flex-col justify-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-2">
            Good evening, {firstName}! 👋
          </h1>
          <p className="text-slate-600 text-lg">
            Here's what's happening with your account today.
          </p>
        </div>

        <div className="relative bg-[#f97316] md:w-1/3 min-h-[200px] flex flex-col justify-center p-8 overflow-hidden group">
          {bannerImage ? (
            <Image 
              src={bannerImage} 
              alt="Promo" 
              fill 
              className="object-cover opacity-20 group-hover:opacity-30 transition-opacity" 
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-600 opacity-90" />
          )}
          
          <div className="relative z-10">
            <h2 className="text-2xl font-extrabold text-white mb-1 leading-tight">
              {bannerTitle}
            </h2>
            <p className="text-white/90 text-sm mb-4">
              {bannerSubtitle}
            </p>
            <Link href={bannerLink} className="inline-block bg-white text-slate-900 text-sm font-bold px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">
              Explore Marketplace →
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <Package className="h-5 w-5 text-orange-500" />
            <span className="text-sm font-medium">Total Orders</span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{ordersCount}</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <Heart className="h-5 w-5 text-red-500" />
            <span className="text-sm font-medium">Wishlist Items</span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{wishlistCount}</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <Truck className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">Pending Deliveries</span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">0</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 text-slate-500 mb-2">
            <Wallet className="h-5 w-5 text-green-500" />
            <span className="text-sm font-medium">Wallet Balance</span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">₦0</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="font-bold text-slate-900">Recent Orders</h2>
          <Link href="/account/orders" className="text-sm text-orange-500 font-semibold hover:underline">
            View all orders →
          </Link>
        </div>
        
        {user.orders.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>No orders yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Order #</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {user.orders.map(order => (
                <tr key={order.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-bold text-slate-900">{order.orderNumber}</td>
                  <td className="px-6 py-4 text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">{order.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold">{formatNairaShort(order.totalKobo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}