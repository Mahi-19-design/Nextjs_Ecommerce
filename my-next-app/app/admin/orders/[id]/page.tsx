export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
      <h1 className="text-2xl font-bold text-white">Admin Order #{id}</h1>
      <p className="text-sm text-slate-400">
        Allowed status action buttons and full status history will render here in Phase 5.
      </p>
    </div>
  );
}
