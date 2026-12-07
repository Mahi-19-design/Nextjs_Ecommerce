import Link from "next/link";

export default function AdminProductsPage() {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="text-sm text-slate-400">
            Create, edit, and manage catalog inventory.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          + Add Product
        </Link>
      </div>
      <p className="text-sm text-slate-400">
        Full MongoDB-backed admin product table with search, pagination, and soft-delete will be wired in Phase 5.
      </p>
    </div>
  );
}
