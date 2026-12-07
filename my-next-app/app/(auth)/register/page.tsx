import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Join NovaCart for order tracking, wishlist sync, and fast COD checkout.
        </p>
      </div>

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-sky-800">
        Registration with Zod validation &amp; bcrypt password hashing will be wired in Phase 3.
      </div>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-sky-700 hover:text-sky-800">
          Sign in
        </Link>
      </p>
    </div>
  );
}
