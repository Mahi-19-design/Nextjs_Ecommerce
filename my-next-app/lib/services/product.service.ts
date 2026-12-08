import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel, type IProduct } from "@/models/Product";
import { OrderModel } from "@/models/Order";
import { PRODUCTS_PER_PAGE, STORE_CATEGORIES } from "@/lib/constants";
import { slugifyCategory } from "@/lib/format";
import { NotFoundError } from "@/lib/errors";
import type { ProductDTO, ProductFilterParams } from "@/types/product";
import type { ProductInput, ProductPatchInput } from "@/lib/validations/product";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function resolveCategoryName(input: string): string {
  const norm = slugifyCategory(input);
  const found = STORE_CATEGORIES.find(
    (c) => c.slug === norm || c.name.toLowerCase() === input.trim().toLowerCase()
  );
  return found ? found.name : input.trim();
}

function resolveSubCategoryName(input: string, categoryInput?: string): string {
  const norm = slugifyCategory(input);
  for (const cat of STORE_CATEGORIES) {
    if (
      categoryInput &&
      cat.slug !== slugifyCategory(categoryInput) &&
      cat.name.toLowerCase() !== categoryInput.trim().toLowerCase()
    ) {
      continue;
    }
    const found = cat.subCategories.find(
      (s) => s.slug === norm || s.name.toLowerCase() === input.trim().toLowerCase()
    );
    if (found) return found.name;
  }
  return input.trim();
}

export function serializeProduct(doc: IProduct | Record<string, unknown>): ProductDTO {
  const raw = doc as Record<string, unknown>;
  return {
    _id: String(raw._id),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: String(raw.category ?? ""),
    subCategory: String(raw.subCategory ?? ""),
    brand: String(raw.brand ?? ""),
    images: Array.isArray(raw.images) ? raw.images.map(String) : [],
    variants: Array.isArray(raw.variants) ? raw.variants.map(String) : [],
    rating: Number(raw.rating ?? 0),
    numReviews: Number(raw.numReviews ?? 0),
    isActive: Boolean(raw.isActive ?? true),
    isFeatured: Boolean(raw.isFeatured ?? false),
    createdAt: raw.createdAt ? new Date(raw.createdAt as string | Date).toISOString() : undefined,
    updatedAt: raw.updatedAt ? new Date(raw.updatedAt as string | Date).toISOString() : undefined,
  };
}

export interface ListProductsOptions extends ProductFilterParams {
  includeInactive?: boolean;
}

export async function listProducts(options: ListProductsOptions = {}) {
  await connectToDatabase();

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
    includeInactive = false,
  } = options;

  const query: Record<string, unknown> = {};
  if (!includeInactive) {
    query.isActive = true;
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    query.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  if (category.trim()) {
    const catName = resolveCategoryName(category);
    query.category = new RegExp(`^${escapeRegex(catName)}$`, "i");
  }

  if (subCategory.trim()) {
    const subName = resolveSubCategoryName(subCategory, category);
    query.subCategory = new RegExp(`^${escapeRegex(subName)}$`, "i");
  }

  if (brand.trim()) {
    query.brand = new RegExp(`^${escapeRegex(brand.trim())}$`, "i");
  }

  if (
    (typeof minPrice === "number" && !Number.isNaN(minPrice)) ||
    (typeof maxPrice === "number" && !Number.isNaN(maxPrice))
  ) {
    const priceRange: Record<string, number> = {};
    if (typeof minPrice === "number" && !Number.isNaN(minPrice)) {
      priceRange.$gte = minPrice;
    }
    if (typeof maxPrice === "number" && !Number.isNaN(maxPrice)) {
      priceRange.$lte = maxPrice;
    }
    query.price = priceRange;
  }

  let sortStage: Record<string, 1 | -1> = { createdAt: -1 };
  switch (sort) {
    case "price-asc":
      sortStage = { price: 1 };
      break;
    case "price-desc":
      sortStage = { price: -1 };
      break;
    case "rating":
      sortStage = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortStage = { createdAt: -1 };
      break;
  }

  const safeLimit = Math.min(Math.max(1, limit), 100);
  const total = await ProductModel.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const skip = (safePage - 1) * safeLimit;

  const docs = await ProductModel.find(query)
    .sort(sortStage)
    .skip(skip)
    .limit(safeLimit)
    .lean();

  return {
    items: docs.map((doc) => serializeProduct(doc)),
    total,
    page: safePage,
    totalPages,
  };
}

export async function getFeaturedAndNewProducts(limit = 4) {
  await connectToDatabase();
  const [featured, newest] = await Promise.all([
    ProductModel.find({ isActive: true, isFeatured: true })
      .sort({ rating: -1, createdAt: -1 })
      .limit(limit)
      .lean(),
    ProductModel.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
  ]);

  return {
    featured: featured.map((d) => serializeProduct(d)),
    newest: newest.map((d) => serializeProduct(d)),
  };
}

export async function getCatalogBrands(): Promise<string[]> {
  await connectToDatabase();
  const brands = await ProductModel.distinct("brand", { isActive: true });
  return brands.map(String).sort();
}

export async function getCategoryCounts(): Promise<
  Record<string, { total: number; subCategories: Record<string, number> }>
> {
  await connectToDatabase();
  const rows = await ProductModel.aggregate<{
    _id: { category: string; subCategory: string };
    count: number;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: { category: "$category", subCategory: "$subCategory" },
        count: { $sum: 1 },
      },
    },
  ]);

  const map: Record<string, { total: number; subCategories: Record<string, number> }> = {};
  for (const row of rows) {
    const catSlug = slugifyCategory(row._id.category);
    const subSlug = slugifyCategory(row._id.subCategory);
    if (!map[catSlug]) {
      map[catSlug] = { total: 0, subCategories: {} };
    }
    map[catSlug].total += row.count;
    map[catSlug].subCategories[subSlug] =
      (map[catSlug].subCategories[subSlug] ?? 0) + row.count;
  }
  return map;
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }
  await connectToDatabase();
  const filter: Record<string, unknown> = { _id: id };
  if (!includeInactive) {
    filter.isActive = true;
  }
  const doc = await ProductModel.findOne(filter).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  product: ProductDTO,
  limit = 3
): Promise<ProductDTO[]> {
  if (!mongoose.isValidObjectId(product._id)) {
    return [];
  }
  await connectToDatabase();
  const docs = await ProductModel.find({
    isActive: true,
    category: product.category,
    _id: { $ne: new mongoose.Types.ObjectId(product._id) },
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d));
}

export async function createProduct(input: ProductInput): Promise<ProductDTO> {
  await connectToDatabase();
  const created = await ProductModel.create({
    ...input,
    rating: 0,
    numReviews: 0,
  });
  return serializeProduct(created.toObject());
}

export async function updateProduct(
  id: string,
  input: ProductInput | ProductPatchInput
): Promise<ProductDTO> {
  if (!mongoose.isValidObjectId(id)) {
    throw new NotFoundError("Product not found.");
  }
  await connectToDatabase();
  const updated = await ProductModel.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new NotFoundError("Product not found.");
  }
  return serializeProduct(updated);
}

export async function deleteProduct(
  id: string
): Promise<{ softDeleted: boolean }> {
  if (!mongoose.isValidObjectId(id)) {
    throw new NotFoundError("Product not found.");
  }
  await connectToDatabase();

  const existing = await ProductModel.findById(id);
  if (!existing) {
    throw new NotFoundError("Product not found.");
  }

  const hasOrders = await OrderModel.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { softDeleted: true };
  }

  await ProductModel.deleteOne({ _id: existing._id });
  return { softDeleted: false };
}
