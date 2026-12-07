"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { STORE_CATEGORIES } from "@/lib/constants";
import { slugifyCategory } from "@/lib/format";

interface ProductsSidebarProps {
  brands: string[];
}

export function ProductsSidebar({ brands }: ProductsSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function applyPriceFilter(e: React.FormEvent) {
    e.preventDefault();
    updateParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function resetAll() {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  const hasFilters =
    Boolean(activeCategory) ||
    Boolean(activeSubCategory) ||
    Boolean(activeBrand) ||
    Boolean(searchParams.get("minPrice")) ||
    Boolean(searchParams.get("maxPrice")) ||
    Boolean(searchParams.get("search"));

  return (
    <aside aria-label="Product filters" className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <Filter className="h-4 w-4 text-sky-600" />
          <span>Filters</span>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Categories & Subcategories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Categories
        </h3>
        <ul className="space-y-2 text-sm">
          <li>
            <Link
              href="/products"
              className={`block rounded-lg px-2.5 py-1.5 transition-colors ${
                pathname === "/products" && !activeCategory
                  ? "bg-sky-50 font-semibold text-sky-700"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              All Products
            </Link>
          </li>
          {STORE_CATEGORIES.map((cat) => {
            const isCatSelected =
              slugifyCategory(activeCategory) === cat.slug ||
              activeCategory.toLowerCase() === cat.name.toLowerCase();

            return (
              <li key={cat.slug} className="space-y-1">
                <button
                  type="button"
                  onClick={() =>
                    updateParams({
                      category: isCatSelected ? null : cat.name,
                      subCategory: null,
                    })
                  }
                  className={`w-full text-left rounded-lg px-2.5 py-1.5 transition-colors ${
                    isCatSelected && !activeSubCategory
                      ? "bg-sky-50 font-semibold text-sky-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {cat.name}
                </button>
                <ul className="ml-3 space-y-0.5 border-l border-slate-200 pl-2.5">
                  {cat.subCategories.map((sub) => {
                    const isSubSelected =
                      isCatSelected &&
                      (slugifyCategory(activeSubCategory) === sub.slug ||
                        activeSubCategory.toLowerCase() === sub.name.toLowerCase());
                    return (
                      <li key={sub.slug}>
                        <button
                          type="button"
                          onClick={() =>
                            updateParams({
                              category: cat.name,
                              subCategory: isSubSelected ? null : sub.name,
                            })
                          }
                          className={`w-full text-left rounded-md px-2 py-1 text-xs transition-colors ${
                            isSubSelected
                              ? "bg-sky-50 font-semibold text-sky-700"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {sub.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Brands
        </h3>
        <div className="space-y-1.5">
          {brands.map((brand) => {
            const selected = activeBrand.toLowerCase() === brand.toLowerCase();
            return (
              <button
                key={brand}
                type="button"
                onClick={() => updateParams({ brand: selected ? null : brand })}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                  selected
                    ? "bg-sky-50 font-semibold text-sky-700"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{brand}</span>
                {selected && <span className="text-xs">Selected</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <form onSubmit={applyPriceFilter} className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Price Range (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="minPrice" className="sr-only">
              Minimum price
            </label>
            <input
              id="minPrice"
              type="number"
              min={0}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="maxPrice" className="sr-only">
              Maximum price
            </label>
            <input
              id="maxPrice"
              type="number"
              min={0}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
        >
          Apply Price
        </button>
      </form>
    </aside>
  );
}
