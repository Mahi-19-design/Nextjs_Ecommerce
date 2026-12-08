import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { CartModel } from "@/models/Cart";
import { ProductModel } from "@/models/Product";
import type { CartItem } from "@/types";

interface IncomingCartEntry {
  productId: string;
  variant: string;
  quantity: number;
}

/**
 * Hydrates DB cart items against active products, capping quantities at available stock
 * and dropping deleted or inactive products.
 */
async function hydrateAndSanitizeCartItems(
  rawItems: { productId: string; variant: string; quantity: number }[]
): Promise<{
  hydrated: CartItem[];
  persistable: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
}> {
  const validIds = Array.from(
    new Set(
      rawItems
        .map((item) => item.productId)
        .filter((id) => mongoose.isValidObjectId(id))
    )
  ).map((id) => new mongoose.Types.ObjectId(id));

  if (validIds.length === 0) {
    return { hydrated: [], persistable: [] };
  }

  const products = await ProductModel.find({
    _id: { $in: validIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));
  const mergedMap = new Map<string, CartItem>();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product) continue;

    const variant = item.variant?.trim() || product.variants[0] || "Standard";
    const key = `${item.productId}::${variant}`;
    const existing = mergedMap.get(key);
    const desiredQty = (existing ? existing.quantity : 0) + item.quantity;
    const clampedQty = Math.min(Math.max(1, desiredQty), product.stock);

    mergedMap.set(key, {
      productId: String(product._id),
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/products/smartphone.svg",
      variant,
      quantity: clampedQty,
      stock: product.stock,
    });
  }

  const hydrated = Array.from(mergedMap.values());
  const persistable = hydrated.map((item) => ({
    product: new mongoose.Types.ObjectId(item.productId),
    variant: item.variant,
    quantity: item.quantity,
  }));

  return { hydrated, persistable };
}

export async function getUserCart(userId: string): Promise<CartItem[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }
  await connectToDatabase();

  const cart = await CartModel.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const rawItems = cart.items.map((i) => ({
    productId: String(i.product),
    variant: i.variant,
    quantity: i.quantity,
  }));

  const { hydrated, persistable } = await hydrateAndSanitizeCartItems(rawItems);

  // Persist cleanup if stale/inactive items were removed
  if (persistable.length !== cart.items.length) {
    await CartModel.updateOne({ _id: cart._id }, { $set: { items: persistable } });
  }

  return hydrated;
}

export async function syncUserCart(
  userId: string,
  incomingItems: IncomingCartEntry[],
  mode: "merge" | "replace" = "replace"
): Promise<CartItem[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }
  await connectToDatabase();

  let combined: IncomingCartEntry[] = [];

  if (mode === "merge") {
    const existingCart = await CartModel.findOne({ user: userId }).lean();
    if (existingCart) {
      combined.push(
        ...existingCart.items.map((i) => ({
          productId: String(i.product),
          variant: i.variant,
          quantity: i.quantity,
        }))
      );
    }
  }

  combined = combined.concat(incomingItems);

  const { hydrated, persistable } = await hydrateAndSanitizeCartItems(combined);

  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { items: persistable } },
    { upsert: true, new: true }
  );

  return hydrated;
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!mongoose.isValidObjectId(userId)) return;
  await connectToDatabase();
  await CartModel.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
