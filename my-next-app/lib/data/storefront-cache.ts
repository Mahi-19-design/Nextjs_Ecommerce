import { cacheLife, cacheTag } from "next/cache";
import {
  getCatalogBrands,
  getCategoryCounts,
  getFeaturedAndNewProducts,
  getProductById,
  getRelatedProducts,
  listProducts,
} from "@/lib/services/product.service";
import {
  INITIAL_PRODUCTS,
  getCatalogMeta,
  getInitialProductById,
  getRelatedInitialProducts,
  queryInitialProducts,
} from "@/lib/data/catalog";
import { slugifyCategory } from "@/lib/format";
import type { ProductDTO, ProductFilterParams } from "@/types/product";

export async function getCachedHomeProducts() {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  try {
    return await getFeaturedAndNewProducts(4);
  } catch {
    const active = INITIAL_PRODUCTS.filter((p) => p.isActive);
    return {
      featured: active.filter((p) => p.isFeatured).slice(0, 4),
      newest: active.slice(0, 4),
    };
  }
}

export async function getCachedProductList(params: ProductFilterParams) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  try {
    return await listProducts(params);
  } catch {
    return queryInitialProducts(params);
  }
}

export async function getCachedCatalogBrands() {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  try {
    return await getCatalogBrands();
  } catch {
    return getCatalogMeta().brands;
  }
}

export async function getCachedCategoryCounts() {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  try {
    return await getCategoryCounts();
  } catch {
    const map: Record<
      string,
      { total: number; subCategories: Record<string, number> }
    > = {};
    for (const p of INITIAL_PRODUCTS.filter((item) => item.isActive)) {
      const catSlug = slugifyCategory(p.category);
      const subSlug = slugifyCategory(p.subCategory);
      if (!map[catSlug]) map[catSlug] = { total: 0, subCategories: {} };
      map[catSlug].total += 1;
      map[catSlug].subCategories[subSlug] =
        (map[catSlug].subCategories[subSlug] ?? 0) + 1;
    }
    return map;
  }
}

export async function getCachedProductById(id: string) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products", `product-${id}`);
  try {
    return await getProductById(id);
  } catch {
    return getInitialProductById(id);
  }
}

export async function getCachedRelatedProducts(product: ProductDTO) {
  "use cache";
  cacheLife({ revalidate: 60 });
  cacheTag("products");
  try {
    return await getRelatedProducts(product, 3);
  } catch {
    return getRelatedInitialProducts(product, 3);
  }
}
