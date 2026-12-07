import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
        404 — Order Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        We couldn&apos;t find this order
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        The order may not exist or you may not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
