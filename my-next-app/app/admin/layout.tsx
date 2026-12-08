import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-slate-100">
      <Suspense
        fallback={
          <div className="w-full md:w-64 shrink-0 bg-slate-950 border-r border-slate-800" />
        }
      >
        <AdminSidebar />
      </Suspense>
      <div className="flex flex-1 flex-col min-w-0 bg-slate-900/40">
        <AdminHeader />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
