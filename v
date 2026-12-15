"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  Wallet,
  Settings,
  LogOut,
  Megaphone,
  BarChart3,
  Users,
  MessageSquare,
  Bell,
} from "lucide-react";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/vendor", icon: LayoutDashboard },
  { name: "Products", href: "/vendor/products", icon: Package },
  { name: "Orders", href: "/vendor/orders", icon: ShoppingBag },
  { name: "Notifications", href: "/vendor/notifications", icon: Bell },
  { name: "Storefront", href: "/vendor/store", icon: Store },
  { name: "Analytics", href: "/vendor/store/analytics", icon: BarChart3 },
  { name: "Followers", href: "/vendor/followers", icon: Users },
  { name: "Reviews", href: "/vendor/reviews", icon: MessageSquare },
  { name: "Advertising", href: "/vendor/advertising", icon: Megaphone },
  { name: "Finance", href: "/vendor/finance", icon: Wallet },
  { name: "Settings", href: "/vendor/settings", icon: Settings },
];

export function VendorSidebar({
  user,
  vendor,
}: {
  user?: any;
  vendor?: any;
}) {
  const pathname = usePathname();

  const displayName =
    vendor?.name ||
    user?.name ||
    user?.email?.split("@")[0] ||
    "Seller";
  const initial = (
    user?.name ||
    vendor?.name ||
    user?.email ||
    "S"
  )
    .charAt(0)
    .toUpperCase();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 shrink-0 hidden md:flex">
      <div className="h-20 flex items-center px-8 border-b border-slate-100">
        <Link href="/vendor" className="flex items-center gap-1.5">
          <span className="text-slate-900 font-extrabold text-xl tracking-tight">
            Isource
          </span>
          <span className="text-[#f97316] font-bold text-xl">Seller</span>
        </Link>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          const linkClass =
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors " +
            (isActive
              ? "bg-orange-50 text-[#f97316]"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900");
          const iconClass =
            "h-5 w-5 " + (isActive ? "text-[#f97316]" : "text-slate-400");
          return (
            <Link key={item.name} href={item.href} className={linkClass}>
              <Icon className={iconClass} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pb-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-[#f97316] text-white flex items-center justify-center font-bold text-sm shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">
              {displayName}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.email || vendor?.status || "Seller account"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 mt-auto">
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-5 w-5 text-slate-400" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}