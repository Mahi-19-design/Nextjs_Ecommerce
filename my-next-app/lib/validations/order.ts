import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const checkoutAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid 10–15 digit phone number."),
  addressLine: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters.")
    .max(250),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode."),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES as [string, ...string[]]),
  note: z.string().trim().max(300).optional(),
});

export const orderReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(4, "Please provide a brief reason (at least 4 characters).")
    .max(300, "Reason cannot exceed 300 characters."),
});

export type CheckoutAddressInput = z.infer<typeof checkoutAddressSchema>;
