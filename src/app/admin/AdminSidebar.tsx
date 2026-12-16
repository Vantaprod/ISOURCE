"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogOut,
  LayoutDashboard,
  ShoppingBag,
  Users,
  Store,
  Box,
  Truck,
  Megaphone,
  Settings,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/vendors", label: "Vendors", icon: Store },
  { href: "/admin/users", label: "Customers", icon: Users },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/logistics", label: "Logistics", icon: Truck },
  { href: "/admin/advertising", label: "Advertising", icon: Megaphone },
  { href: "/admin/moderation", label: "Moderation", icon: ShieldCheck },
  { href: "/admin/brands", label: "Brands", icon: Box },
  { href: "/admin/policies", label: "Policies", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col fixed inset-y-0 z-50">
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <Link
          href="/admin"
          className="text-xl font-extrabold text-[#f97316] tracking-tight"
        >
          Isource <span className="text-white">Admin</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin" &&
              !!pathname &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <item.icon
                className={`h-4 w-4 ${
                  isActive ? "text-[#f97316]" : "text-slate-400"
                }`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}