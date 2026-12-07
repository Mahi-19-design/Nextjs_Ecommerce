import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to manage orders, sync your cart, and checkout.
        </p>
      </div>

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-800">
        Credentials + Google Auth.js login will be wired in Phase 3.
      </div>

      <p className="text-center text-sm text-slate-600">
        New to NovaCart?{" "}
        <Link href="/register" className="font-semibold text-sky-700 hover:text-sky-800">
          Create an account
        </Link>
      </p>
    </div>
  );
}
