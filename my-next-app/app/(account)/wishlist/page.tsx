import Link from "next/link";

export default function WishlistPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
          <p className="text-sm text-slate-500">
            Saved products you want to revisit later.
          </p>
        </div>
        <Link
          href="/products"
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          Explore Products
        </Link>
      </div>
      <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
        Persistent Zustand wishlist items will render here in Phase 4.
      </div>
    </div>
  );
}
