import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
          About NovaCart
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Built for reliable everyday commerce
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          NovaCart is a modern full-stack e-commerce storefront bringing together
          curated consumer electronics, weather-ready fashion, and thoughtful home
          living tools with transparent Cash on Delivery and real-time order
          status tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-2xl font-extrabold text-slate-900">100%</p>
          <p className="mt-1 text-sm text-slate-600">
            Verified buyer reviews linked directly to delivered orders
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-2xl font-extrabold text-slate-900">7 Days</p>
          <p className="mt-1 text-sm text-slate-600">
            Hassle-free return window starting from the moment of delivery
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-2xl font-extrabold text-slate-900">COD</p>
          <p className="mt-1 text-sm text-slate-600">
            Pay at your doorstep with full status history transparency
          </p>
        </div>
      </div>

      <div>
        <Link
          href="/products"
          className="inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Browse Catalog
        </Link>
      </div>
    </div>
  );
}
