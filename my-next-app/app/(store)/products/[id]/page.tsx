import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Star, Truck, ShieldCheck } from "lucide-react";
import {
  getInitialProductById,
  getRelatedInitialProducts,
  INITIAL_PRODUCTS,
} from "@/lib/data/catalog";
import { formatPrice, slugifyCategory } from "@/lib/format";
import { ProductDetailActions } from "@/components/store/ProductDetailActions";
import { ProductCard } from "@/components/store/ProductCard";
import type { ProductDTO } from "@/types/product";

export async function generateStaticParams() {
  return INITIAL_PRODUCTS.slice(0, 6).map((p) => ({ id: p._id }));
}

async function RelatedProductsSection({ product }: { product: ProductDTO }) {
  const related = getRelatedInitialProducts(product, 3);
  if (related.length === 0) return null;

  return (
    <section className="mt-12 border-t border-slate-200 pt-10">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
        <Link
          href={`/categories/${slugifyCategory(product.category)}`}
          className="text-sm font-semibold text-sky-700 hover:text-sky-800"
        >
          More in {product.category} &rarr;
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getInitialProductById(id);

  if (!product) {
    notFound();
  }

  const outOfStock = product.stock <= 0;

  return (
    <div className="space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/products" className="hover:text-slate-900">
          Products
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${slugifyCategory(product.category)}`}
          className="hover:text-slate-900"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-800 truncate">{product.name}</span>
      </nav>

      {/* Main detail card */}
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2 lg:p-8">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
          <Image
            src={product.images[0] || "/images/products/smartphone.svg"}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-8"
          />
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-700">
                {product.brand}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  outOfStock
                    ? "bg-rose-100 text-rose-800"
                    : product.stock <= 5
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {outOfStock
                  ? "Out of Stock"
                  : product.stock <= 5
                  ? `Low Stock (${product.stock} left)`
                  : `In Stock (${product.stock})`}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-sm text-slate-500">
                {product.numReviews} verified reviews
              </span>
            </div>

            <p className="text-3xl font-extrabold text-slate-900">
              {formatPrice(product.price)}
            </p>

            <p className="text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>

            <ProductDetailActions product={product} />
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-sky-600 shrink-0" />
              <span>Free delivery over ₹999</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Cash on Delivery &middot; 7-day returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section (connected to MongoDB Review model in Phase 5) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Customer Reviews</h2>
            <p className="text-xs text-slate-500">
              Only verified buyers with a delivered order can submit a review.
            </p>
          </div>
          <div className="text-sm font-semibold text-slate-800">
            {product.rating.toFixed(1)} / 5 ({product.numReviews} reviews)
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Live verified reviews load here once connected to MongoDB in Phase 2 &amp; Phase 5.
        </p>
      </section>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <RelatedProductsSection product={product} />
      </Suspense>
    </div>
  );
}
