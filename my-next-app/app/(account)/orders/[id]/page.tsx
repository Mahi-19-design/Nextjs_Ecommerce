export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
      <h1 className="text-2xl font-bold text-slate-900">Order #{id}</h1>
      <p className="text-sm text-slate-500">
        Order details, status history timeline, cancel button, and return workflow will render here in Phase 5.
      </p>
    </div>
  );
}
