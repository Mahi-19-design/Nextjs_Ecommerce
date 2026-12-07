import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
        404 — Product Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        This product is unavailable or has been removed
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Explore our active catalog to find similar items.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Browse All Products
      </Link>
    </div>
  );
}
