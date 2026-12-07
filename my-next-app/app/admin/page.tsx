import { Suspense } from "react";
import Link from "next/link";
import { INITIAL_PRODUCTS } from "@/lib/data/catalog";

async function AdminRevenueCards() {
  const placeholders = [
    { label: "Today's Revenue", value: "₹0" },
    { label: "Yesterday's Revenue", value: "₹0" },
    { label: "This Week", value: "₹0" },
    { label: "Last Week", value: "₹0" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {placeholders.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {card.label}
          </p>
          <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
          <p className="mt-1 text-xs text-slate-500">
            Ledger totals activate in Phase 2 &amp; 5
          </p>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  const lowStock = INITIAL_PRODUCTS.filter((p) => p.stock <= 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Store performance, revenue ledger, and order fulfillment overview.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-800" />
            ))}
          </div>
        }
      >
        <AdminRevenueCards />
      </Suspense>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">
              Catalog Summary
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Manage Products &rarr;
            </Link>
          </div>
          <p className="text-sm text-slate-400">
            {INITIAL_PRODUCTS.length} initial products configured in seed catalog.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-base font-semibold text-white mb-4">
            Low Stock Alerts (&le; 5 units)
          </h2>
          <ul className="space-y-2 text-sm">
            {lowStock.map((item) => (
              <li
                key={item._id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2"
              >
                <span className="text-slate-200">{item.name}</span>
                <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                  {item.stock} left
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
