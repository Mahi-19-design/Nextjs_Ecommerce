export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
          Customer Support
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          Contact NovaCart
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Have questions about an order, delivery, or 7-day return request? Reach
          out to our support team anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
          <h2 className="text-base font-bold text-slate-900">Support Hours</h2>
          <p className="text-sm text-slate-600">Monday – Saturday: 9:00 AM – 7:00 PM IST</p>
          <p className="text-sm text-slate-600">Email: support@novacart.example</p>
          <p className="text-sm text-slate-600">Phone: +91 80000 12345</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
          <h2 className="text-base font-bold text-slate-900">Fulfillment Hub</h2>
          <p className="text-sm text-slate-600">NovaCart Commerce Pvt. Ltd.</p>
          <p className="text-sm text-slate-600">42 Indiranagar 100 Feet Rd, Bengaluru 560038</p>
          <p className="text-sm text-slate-600">Cash on Delivery across major Indian pincodes</p>
        </div>
      </div>
    </div>
  );
}
