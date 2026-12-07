import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { ProductDTO } from "@/types/product";
import { formatPrice } from "@/lib/format";
import { WishlistToggleButton } from "./WishlistToggleButton";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const outOfStock = product.stock <= 0;
  const imageSrc = product.images[0] || "/images/products/smartphone.svg";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:border-slate-300 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link href={`/products/${product._id}`} className="block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-3 right-3 z-10">
          <WishlistToggleButton productId={product._id} productName={product.name} />
        </div>

        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {outOfStock ? (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          ) : product.stock <= 5 ? (
            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Only {product.stock} left
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium uppercase tracking-wide text-sky-700">
            {product.brand}
          </span>
          <span>{product.subCategory}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-1.5 text-base font-semibold text-slate-900 line-clamp-1 group-hover:text-sky-700 transition-colors"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-slate-500 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(product.price)}
          </span>
          <div className="flex items-center gap-1 text-xs font-medium text-slate-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-slate-400">({product.numReviews})</span>
          </div>
        </div>
      </div>
    </article>
  );
}
