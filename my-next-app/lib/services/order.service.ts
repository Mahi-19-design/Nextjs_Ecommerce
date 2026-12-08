import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel, type IOrder } from "@/models/Order";
import { CartModel } from "@/models/Cart";
import { ProductModel } from "@/models/Product";
import { RevenueEntryModel } from "@/models/RevenueEntry";
import { calculateShippingFee } from "@/lib/constants";
import {
  canTransitionOrder,
  shouldRestoreStockOnTransition,
} from "@/lib/order-status";
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/lib/errors";
import type {
  OrderDTO,
  OrderStatus,
  ShippingAddress,
  UserRole,
} from "@/types/order";

function serializeOrder(doc: IOrder | Record<string, unknown>): OrderDTO {
  const raw = doc as Record<string, unknown>;
  const rawUser = raw.user;
  let serializedUser: OrderDTO["user"] = String(rawUser ?? "");

  if (rawUser && typeof rawUser === "object" && "_id" in rawUser) {
    const u = rawUser as Record<string, unknown>;
    serializedUser = {
      _id: String(u._id),
      name: String(u.name ?? ""),
      email: String(u.email ?? ""),
    };
  }

  const items = Array.isArray(raw.items)
    ? raw.items.map((item: Record<string, unknown>) => ({
        product: String(item.product),
        name: String(item.name),
        image: String(item.image),
        price: Number(item.price),
        variant: String(item.variant),
        quantity: Number(item.quantity),
      }))
    : [];

  const history = Array.isArray(raw.statusHistory)
    ? raw.statusHistory.map((h: Record<string, unknown>) => ({
        status: h.status as OrderStatus,
        changedBy: String(h.changedBy),
        role: h.role as UserRole,
        note: h.note ? String(h.note) : undefined,
        changedAt: new Date(h.changedAt as string | Date).toISOString(),
      }))
    : [];

  return {
    _id: String(raw._id),
    orderNumber: String(raw.orderNumber),
    user: serializedUser,
    items,
    shippingAddress: raw.shippingAddress as ShippingAddress,
    subtotal: Number(raw.subtotal),
    shippingFee: Number(raw.shippingFee),
    total: Number(raw.total),
    paymentMethod: "COD",
    status: raw.status as OrderStatus,
    statusHistory: history,
    deliveredAt: raw.deliveredAt
      ? new Date(raw.deliveredAt as string | Date).toISOString()
      : undefined,
    createdAt: new Date(raw.createdAt as string | Date).toISOString(),
    updatedAt: new Date(raw.updatedAt as string | Date).toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `NC-${y}${m}${d}-${rand}`;
}

export async function createOrderFromCart(
  userId: string,
  shippingAddress: ShippingAddress
): Promise<OrderDTO> {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError("Invalid user session.", 400);
  }
  await connectToDatabase();

  const cart = await CartModel.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ConflictError("Your cart is empty.");
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await ProductModel.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // Validate existence, active state, and stock before mutating
  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const cartItem of cart.items) {
    const product = productMap.get(String(cartItem.product));
    if (!product || !product.isActive) {
      throw new ConflictError(
        "One or more items in your cart are no longer available."
      );
    }
    if (product.stock < cartItem.quantity) {
      throw new ConflictError(
        `Insufficient stock for "${product.name}". Only ${product.stock} remaining.`
      );
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0] || "/images/products/smartphone.svg",
      price: product.price,
      variant: cartItem.variant,
      quantity: cartItem.quantity,
    });
  }

  // Atomically decrement stock with rollback protection on concurrent checkout
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] =
    [];
  try {
    for (const item of orderItems) {
      const updated = await ProductModel.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new ConflictError(
          `"${item.name}" just ran out of stock. Please review your cart.`
        );
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }
  } catch (err) {
    // Roll back previously decremented stock
    for (const dec of decremented) {
      await ProductModel.updateOne(
        { _id: dec.productId },
        { $inc: { stock: dec.quantity } }
      );
    }
    throw err;
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const order = await OrderModel.create({
    orderNumber: generateOrderNumber(),
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await CartModel.updateOne({ user: userId }, { $set: { items: [] } });

  return serializeOrder(order.toObject());
}

export async function listUserOrders(
  userId: string,
  statusGroup?: string
): Promise<OrderDTO[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }
  await connectToDatabase();

  const filter: Record<string, unknown> = { user: userId };

  switch (statusGroup) {
    case "active":
      filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
      break;
    case "delivered":
      filter.status = "DELIVERED";
      break;
    case "cancelled":
      filter.status = { $in: ["CANCELLED", "REJECTED"] };
      break;
    case "returns":
      filter.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
      break;
    default:
      break;
  }

  const docs = await OrderModel.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d));
}

export async function listAdminOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}) {
  await connectToDatabase();
  const { status = "PENDING", search = "", page = 1, limit = 15 } = options;

  const filter: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const { UserModel } = await import("@/models/User");
    const matchingUsers = await UserModel.find({ email: regex }).select("_id").lean();
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [
      { orderNumber: regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const safeLimit = Math.min(Math.max(1, limit), 100);
  const total = await OrderModel.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const docs = await OrderModel.find(filter)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .skip((safePage - 1) * safeLimit)
    .limit(safeLimit)
    .lean();

  return {
    items: docs.map((d) => serializeOrder(d)),
    total,
    page: safePage,
    totalPages,
  };
}

export async function getOrderById(
  orderId: string,
  actor: { id: string; role: UserRole }
): Promise<OrderDTO | null> {
  if (!mongoose.isValidObjectId(orderId)) {
    return null;
  }
  await connectToDatabase();

  const doc = await OrderModel.findById(orderId)
    .populate("user", "name email")
    .lean();

  if (!doc) {
    return null;
  }

  const ownerId =
    typeof doc.user === "object" && doc.user !== null && "_id" in doc.user
      ? String((doc.user as { _id: unknown })._id)
      : String(doc.user);

  if (actor.role !== "ADMIN" && ownerId !== actor.id) {
    return null;
  }

  return serializeOrder(doc);
}

export async function transitionOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
  actor: { id: string; role: UserRole },
  note?: string
): Promise<OrderDTO> {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new NotFoundError("Order not found.");
  }
  await connectToDatabase();

  const existing = await OrderModel.findById(orderId);
  if (!existing) {
    throw new NotFoundError("Order not found.");
  }

  if (actor.role !== "ADMIN" && String(existing.user) !== actor.id) {
    throw new ForbiddenError("You are not authorized to modify this order.");
  }

  const check = canTransitionOrder(
    existing.status,
    nextStatus,
    actor.role,
    existing.deliveredAt
  );

  if (!check.allowed || !check.rule) {
    throw new ConflictError(
      check.reason || `Invalid transition from ${existing.status} to ${nextStatus}.`
    );
  }

  const cleanNote = note?.trim();
  if (check.rule.requiresReason && !cleanNote) {
    throw new AppError("A reason is required for this status update.", 400);
  }

  const now = new Date();
  const setFields: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === "DELIVERED") {
    setFields.deliveredAt = now;
  }

  const updated = await OrderModel.findOneAndUpdate(
    { _id: existing._id, status: existing.status },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actor.id),
          role: actor.role,
          note: cleanNote || `Status updated to ${nextStatus}`,
          changedAt: now,
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    throw new ConflictError(
      "Order status changed concurrently. Please refresh and try again."
    );
  }

  // Restore inventory on CANCELLED, REJECTED, or RETURNED
  if (shouldRestoreStockOnTransition(nextStatus)) {
    for (const item of updated.items) {
      await ProductModel.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  // Record Revenue Ledger entries
  if (nextStatus === "DELIVERED") {
    await RevenueEntryModel.updateOne(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: updated.total,
          createdAt: now,
        },
      },
      { upsert: true }
    );
  } else if (nextStatus === "RETURNED") {
    await RevenueEntryModel.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -Math.abs(updated.total),
          createdAt: now,
        },
      },
      { upsert: true }
    );
  }

  return serializeOrder(updated.toObject());
}
