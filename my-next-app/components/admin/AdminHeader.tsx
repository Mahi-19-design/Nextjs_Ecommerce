import Link from "next/link";
import { ShieldCheck } from "lucide-react";

interface AdminHeaderProps {
  adminName?: string;
}

export function AdminHeader({ adminName = "Store Admin" }: AdminHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900 px-6 text-slate-100">
      <div className="flex items-center gap-2 text-sm text-slate-300">
        <ShieldCheck className="h-4 w-4 text-indigo-400" />
        <span className="font-medium">Store Management Console</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-xs text-slate-400 hidden sm:inline">
          Signed in as <strong className="text-slate-100">{adminName}</strong>
        </span>
        <Link
          href="/products"
          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
        >
          View Store
        </Link>
      </div>
    </header>
  );
}
