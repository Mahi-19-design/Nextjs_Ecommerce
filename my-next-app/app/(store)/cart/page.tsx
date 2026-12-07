import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function CartPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Shopping Cart
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Review your items before proceeding to Cash on Delivery checkout.
      </p>

      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Persistent Zustand cart &amp; login DB sync will be wired in Phase 4.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
