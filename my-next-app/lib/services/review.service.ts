import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { ReviewModel } from "@/models/Review";
import { ProductModel } from "@/models/Product";
import { OrderModel } from "@/models/Order";
import { ForbiddenError, NotFoundError, ConflictError } from "@/lib/errors";
import type { ReviewDTO } from "@/types";
import type { ReviewInput } from "@/lib/validations/cart-review";

function serializeReview(doc: Record<string, unknown>): ReviewDTO {
  const userObj = (doc.user as Record<string, unknown> | undefined) ?? {};
  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: {
      _id: String(userObj._id ?? doc.user ?? ""),
      name: String(userObj.name ?? "Verified Customer"),
      image: userObj.image ? String(userObj.image) : undefined,
    },
    rating: Number(doc.rating ?? 0),
    comment: String(doc.comment ?? ""),
    verifiedPurchase: Boolean(doc.verifiedPurchase ?? true),
    createdAt: new Date(doc.createdAt as string | Date).toISOString(),
    updatedAt: new Date(doc.updatedAt as string | Date).toISOString(),
  };
}

export async function getReviewsForProduct(productId: string): Promise<ReviewDTO[]> {
  if (!mongoose.isValidObjectId(productId)) {
    return [];
  }
  await connectToDatabase();
  const docs = await ReviewModel.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => serializeReview(d as unknown as Record<string, unknown>));
}

export async function recalculateProductRating(productId: string): Promise<void> {
  if (!mongoose.isValidObjectId(productId)) return;
  await connectToDatabase();

  const stats = await ReviewModel.aggregate<{
    _id: mongoose.Types.ObjectId;
    avgRating: number;
    count: number;
  }>([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const count = stats[0]?.count ?? 0;

  await ProductModel.findByIdAndUpdate(productId, {
    $set: { rating: avg, numReviews: count },
  });
}

export async function hasDeliveredPurchase(
  userId: string,
  productId: string
): Promise<boolean> {
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(productId)) {
    return false;
  }
  await connectToDatabase();
  const exists = await OrderModel.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });
  return Boolean(exists);
}

export async function createReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<ReviewDTO> {
  if (!mongoose.isValidObjectId(productId)) {
    throw new NotFoundError("Product not found.");
  }
  await connectToDatabase();

  const productExists = await ProductModel.exists({ _id: productId, isActive: true });
  if (!productExists) {
    throw new NotFoundError("Product not found.");
  }

  const eligible = await hasDeliveredPurchase(userId, productId);
  if (!eligible) {
    throw new ForbiddenError(
      "Only customers with a delivered order for this product can leave a review."
    );
  }

  const existing = await ReviewModel.findOne({ product: productId, user: userId });
  if (existing) {
    throw new ConflictError("You have already reviewed this product. Edit your existing review instead.");
  }

  const created = await ReviewModel.create({
    product: productId,
    user: userId,
    rating: input.rating,
    comment: input.comment,
    verifiedPurchase: true,
  });

  await recalculateProductRating(productId);
  const populated = await ReviewModel.findById(created._id)
    .populate("user", "name image")
    .lean();

  return serializeReview(populated as unknown as Record<string, unknown>);
}

export async function updateReview(
  reviewId: string,
  userId: string,
  input: ReviewInput
): Promise<{ review: ReviewDTO; productId: string }> {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new NotFoundError("Review not found.");
  }
  await connectToDatabase();

  const review = await ReviewModel.findById(reviewId);
  if (!review) {
    throw new NotFoundError("Review not found.");
  }
  if (String(review.user) !== userId) {
    throw new ForbiddenError("You can only edit your own reviews.");
  }

  review.rating = input.rating;
  review.comment = input.comment;
  await review.save();

  const productId = String(review.product);
  await recalculateProductRating(productId);

  const populated = await ReviewModel.findById(review._id)
    .populate("user", "name image")
    .lean();

  return {
    review: serializeReview(populated as unknown as Record<string, unknown>),
    productId,
  };
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  isAdmin = false
): Promise<{ productId: string }> {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new NotFoundError("Review not found.");
  }
  await connectToDatabase();

  const review = await ReviewModel.findById(reviewId);
  if (!review) {
    throw new NotFoundError("Review not found.");
  }
  if (!isAdmin && String(review.user) !== actorId) {
    throw new ForbiddenError("You can only delete your own reviews.");
  }

  const productId = String(review.product);
  await ReviewModel.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { productId };
}

export async function listAllReviewsForAdmin() {
  await connectToDatabase();
  const docs = await ReviewModel.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => {
    const raw = d as unknown as Record<string, unknown>;
    const user = (raw.user as Record<string, unknown> | undefined) ?? {};
    const product = (raw.product as Record<string, unknown> | undefined) ?? {};
    return {
      _id: String(raw._id),
      rating: Number(raw.rating ?? 0),
      comment: String(raw.comment ?? ""),
      createdAt: new Date(raw.createdAt as string | Date).toISOString(),
      user: {
        _id: String(user._id ?? ""),
        name: String(user.name ?? "Unknown"),
        email: String(user.email ?? ""),
      },
      product: {
        _id: String(product._id ?? ""),
        name: String(product.name ?? "Deleted Product"),
      },
    };
  });
}
