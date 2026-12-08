import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(160, "Product name cannot exceed 160 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000, "Description cannot exceed 2000 characters."),
  price: z.coerce
    .number()
    .finite()
    .min(1, "Price must be at least ₹1.")
    .max(10_000_000, "Price is too high."),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative."),
  category: z.string().trim().min(2, "Category is required."),
  subCategory: z.string().trim().min(2, "Subcategory is required."),
  brand: z.string().trim().min(1, "Brand is required."),
  images: z
    .array(z.string().trim().min(1, "Image URL cannot be empty."))
    .min(1, "At least one product image URL is required."),
  variants: z
    .array(z.string().trim().min(1, "Variant label cannot be empty."))
    .min(1, "At least one variant is required."),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
});

export const productPatchSchema = productSchema.partial();

export type ProductInput = z.infer<typeof productSchema>;
export type ProductPatchInput = z.infer<typeof productPatchSchema>;
