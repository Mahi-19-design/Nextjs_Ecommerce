import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";
import { handleApiError, parseJsonBody } from "@/lib/api-response";
import type { ProductFilterParams } from "@/types/product";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const subCategory = searchParams.get("subCategory") ?? undefined;
    const brand = searchParams.get("brand") ?? undefined;
    const sort =
      (searchParams.get("sort") as ProductFilterParams["sort"]) ?? "newest";
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const limit = Number(searchParams.get("limit") ?? "9") || 9;
    const minPriceRaw = searchParams.get("minPrice");
    const maxPriceRaw = searchParams.get("maxPrice");

    const result = await listProducts({
      search,
      category,
      subCategory,
      brand,
      sort,
      page,
      limit,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    });

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const rawBody = await parseJsonBody(request);
    const parsed = productSchema.parse(rawBody);
    const product = await createProduct(parsed);

    revalidateTag("products", "default");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");

    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
