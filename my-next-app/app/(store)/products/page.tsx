import Link from "next/link";
import { Suspense } from "react";
import { getCachedProductList } from "@/lib/data/storefront-cache";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductsToolbar } from "@/components/store/ProductsToolbar";
import type { ProductFilterParams } from "@/types/product";

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pickString(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : Array.isArray(val) ? val[0] : undefined;
}

async function ProductsCatalogContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = pickString(sp.search) ?? "";
  const category = pickString(sp.category) ?? "";
  const subCategory = pickString(sp.subCategory) ?? "";
  const brand = pickString(sp.brand) ?? "";
  const sort = (pickString(sp.sort) as ProductFilterParams["sort"]) ?? "newest";
  const page = Number(pickString(sp.page) ?? "1") || 1;
  const minPriceRaw = pickString(sp.minPrice);
  const maxPriceRaw = pickString(sp.maxPrice);
  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;

  const { items, total, page: currentPage, totalPages } =
    await getCachedProductList({
      search,
      category,
      subCategory,
      brand,
      sort,
      page,
      minPrice,
      maxPrice,
    });

  function buildPageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (subCategory) params.set("subCategory", subCategory);
    if (brand) params.set("brand", brand);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (minPrice !== undefined) params.set("minPrice", String(minPrice));
    if (maxPrice !== undefined) params.set("maxPrice", String(maxPrice));
    params.set("page", String(targetPage));
    return `/products?${params.toString()}`;
  }

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {category
            ? subCategory
              ? `${category} — ${subCategory}`
              : category
            : "All Products"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Browse verified products with instant filtering and sorting.
        </p>
      </div>

      <ProductsToolbar total={total} />

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No matching products found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing some filters or searching for another term.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-8 flex items-center justify-center gap-2"
            >
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                <Link
                  key={p}
                  href={buildPageHref(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                    p === currentPage
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </Link>
              ))}
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      }
    >
      <ProductsCatalogContent searchParams={searchParams} />
    </Suspense>
  );
}
