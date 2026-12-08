import { NextResponse } from "next/server";
import { getProductById } from "@/lib/services/product.service";
import { getReviewsForProduct } from "@/lib/services/review.service";
import { handleApiError } from "@/lib/api-response";
import { NotFoundError } from "@/lib/errors";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      throw new NotFoundError("Product not found.");
    }
    const reviews = await getReviewsForProduct(id);
    return NextResponse.json({ success: true, reviews }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
