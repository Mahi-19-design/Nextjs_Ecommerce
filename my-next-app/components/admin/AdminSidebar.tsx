"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: ShoppingBag, exact: false },
  { href: "/admin/orders", label: "Orders", icon: Package, exact: false },
  { href: "/admin/users", label: "Users", icon: Users, exact: false },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare, exact: false },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full md:w-64 shrink-0 bg-slate-950 text-slate-200 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800">
        <div>
          <span className="text-base font-bold tracking-tight text-white">
            NovaCart
          </span>
          <span className="ml-2 rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300 border border-indigo-500/30">
            Admin
          </span>
        </div>
      </div>

      <nav
        aria-label="Admin navigation"
        className="flex md:flex-col gap-1 p-3 overflow-x-auto flex-1"
      >
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden md:block border-t border-slate-800 p-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
      </div>
    </aside>
  );
}
