"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";

interface WishlistToggleButtonProps {
  productId: string;
  productName?: string;
  size?: "sm" | "md";
}

export function WishlistToggleButton({
  productId,
  productName = "product",
  size = "sm",
}: WishlistToggleButtonProps) {
  const hydrated = useHydrated();
  const [wishlisted, setWishlisted] = useState(false);

  const active = hydrated && wishlisted;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setWishlisted((prev) => !prev);
      }}
      data-product-id={productId}
      aria-pressed={active}
      aria-label={
        active
          ? `Remove ${productName} from wishlist`
          : `Add ${productName} to wishlist`
      }
      className={`inline-flex items-center justify-center rounded-full border transition-colors ${
        size === "sm" ? "h-9 w-9" : "h-11 px-4 gap-2 text-sm font-medium"
      } ${
        active
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-slate-200 bg-white/90 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      <Heart className={`h-4 w-4 ${active ? "fill-rose-500 text-rose-500" : ""}`} />
      {size === "md" && <span>{active ? "Wishlisted" : "Wishlist"}</span>}
    </button>
  );
}
