import Link from "next/link";

export default function OrdersPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-500">
            Track deliveries, cancel pending orders, or request 7-day returns.
          </p>
        </div>
        <Link
          href="/products"
          className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Shop More
        </Link>
      </div>
      <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
        Your placed orders will appear here after MongoDB &amp; Order workflow wiring (Phase 2 &amp; Phase 5).
      </div>
    </div>
  );
}
