import { z } from "zod";

export const cartItemPayloadSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required."),
  variant: z.string().trim().min(1, "Variant is required.").default("Standard"),
  quantity: z.coerce
    .number()
    .int()
    .min(1, "Quantity must be at least 1.")
    .max(99, "Maximum quantity per item is 99."),
});

export const cartSyncPayloadSchema = z.object({
  items: z.array(cartItemPayloadSchema),
  mode: z.enum(["merge", "replace"]).optional().default("replace"),
});

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters.")
    .max(1000, "Review comment cannot exceed 1000 characters."),
});

export type CartSyncPayload = z.infer<typeof cartSyncPayloadSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
