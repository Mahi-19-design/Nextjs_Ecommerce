import rawProducts from "@/scripts/product.json";
import type { ProductDTO, ProductFilterParams } from "@/types/product";
import { PRODUCTS_PER_PAGE } from "@/lib/constants";
import { slugifyCategory } from "@/lib/format";

const BASE_TIMESTAMP_MS = Date.UTC(2026, 11, 1);

// Deterministic initial catalog used for Phase 1 UI before MongoDB service wiring in Phase 2
export const INITIAL_PRODUCTS: ProductDTO[] = rawProducts.map((p, index) => ({
  ...p,
  _id: `prod-${String(index + 1).padStart(3, "0")}`,
  createdAt: new Date(BASE_TIMESTAMP_MS - index * 86_400_000).toISOString(),
  updatedAt: new Date(BASE_TIMESTAMP_MS - index * 86_400_000).toISOString(),
}));

export function getCatalogMeta(products: ProductDTO[] = INITIAL_PRODUCTS) {
  const active = products.filter((p) => p.isActive);
  const categories = Array.from(new Set(active.map((p) => p.category)));
  const brands = Array.from(new Set(active.map((p) => p.brand))).sort();
  const maxPrice = active.reduce((max, p) => Math.max(max, p.price), 0);
  return { categories, brands, maxPrice };
}

export function queryInitialProducts(params: ProductFilterParams = {}) {
  const {
    search = "",
    page = 1,
    limit = PRODUCTS_PER_PAGE,
    sort = "newest",
    category = "",
    subCategory = "",
    brand = "",
    minPrice,
    maxPrice,
  } = params;

  let filtered = INITIAL_PRODUCTS.filter((p) => p.isActive);

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
    );
  }

  if (category.trim()) {
    const catNorm = slugifyCategory(category);
    filtered = filtered.filter(
      (p) =>
        slugifyCategory(p.category) === catNorm ||
        p.category.toLowerCase() === category.trim().toLowerCase()
    );
  }

  if (subCategory.trim()) {
    const subNorm = slugifyCategory(subCategory);
    filtered = filtered.filter(
      (p) =>
        slugifyCategory(p.subCategory) === subNorm ||
        p.subCategory.toLowerCase() === subCategory.trim().toLowerCase()
    );
  }

  if (brand.trim()) {
    const b = brand.trim().toLowerCase();
    filtered = filtered.filter((p) => p.brand.toLowerCase() === b);
  }

  if (typeof minPrice === "number" && !Number.isNaN(minPrice)) {
    filtered = filtered.filter((p) => p.price >= minPrice);
  }

  if (typeof maxPrice === "number" && !Number.isNaN(maxPrice)) {
    filtered = filtered.filter((p) => p.price <= maxPrice);
  }

  switch (sort) {
    case "price-asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating || b.numReviews - a.numReviews);
      break;
    case "newest":
    default:
      filtered.sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
      );
      break;
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return {
    items,
    total,
    page: safePage,
    totalPages,
  };
}

export function getInitialProductById(id: string): ProductDTO | null {
  return INITIAL_PRODUCTS.find((p) => p._id === id && p.isActive) ?? null;
}

export function getRelatedInitialProducts(product: ProductDTO, limit = 4): ProductDTO[] {
  return INITIAL_PRODUCTS.filter(
    (p) => p.isActive && p._id !== product._id && p.category === product.category
  ).slice(0, limit);
}
