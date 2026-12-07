import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-10 text-center space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-extrabold text-slate-900">
        Order Placed Successfully
      </h1>
      <p className="text-sm text-slate-600">
        Order Reference: <span className="font-mono font-semibold">{id}</span> &middot; Status:{" "}
        <span className="font-semibold text-amber-700">Pending</span>
      </p>
      <div className="flex items-center justify-center gap-3 pt-4">
        <Link
          href={`/orders/${id}`}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
