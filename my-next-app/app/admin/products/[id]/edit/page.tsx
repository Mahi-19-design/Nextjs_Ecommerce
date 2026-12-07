export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3">
      <h1 className="text-2xl font-bold text-white">Edit Product #{id}</h1>
      <p className="text-sm text-slate-400">
        Pre-filled product form with .bind(null, id) Server Action will be wired in Phase 5.
      </p>
    </div>
  );
}
