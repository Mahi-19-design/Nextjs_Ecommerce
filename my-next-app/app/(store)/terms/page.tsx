export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Terms &amp; Return Policy
      </h1>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-600 leading-relaxed">
        <h2 className="text-base font-bold text-slate-900">1. Cash on Delivery Orders</h2>
        <p>
          All orders are placed using Cash on Delivery (COD). Stock is reserved
          upon order placement. You may cancel an order while its status is
          Pending or Confirmed before dispatch.
        </p>

        <h2 className="text-base font-bold text-slate-900 pt-2">2. 7-Day Return Policy</h2>
        <p>
          Delivered orders are eligible for a return request within 7 days of
          the recorded delivery timestamp. Once a return is approved and
          received by our fulfillment team, inventory is restored and the sale
          ledger entry is refunded.
        </p>

        <h2 className="text-base font-bold text-slate-900 pt-2">3. Verified Reviews</h2>
        <p>
          Product reviews are restricted to customers with a delivered order
          containing that product to maintain genuine product ratings.
        </p>
      </section>
    </div>
  );
}
