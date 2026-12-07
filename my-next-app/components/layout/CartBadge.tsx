"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";

interface CartBadgeProps {
  count?: number;
}

export function CartBadge({ count = 0 }: CartBadgeProps) {
  const hydrated = useHydrated();
  const displayCount = hydrated ? count : 0;

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart (${displayCount} items)`}
      className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
    >
      <ShoppingBag className="h-5 w-5" />
      {displayCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-600 px-1 text-[10px] font-bold text-white">
          {displayCount > 99 ? "99+" : displayCount}
        </span>
      )}
    </Link>
  );
}
