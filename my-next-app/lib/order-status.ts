import type { OrderStatus, UserRole } from "@/types/order";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const TERMINAL_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const RETURN_WINDOW_DAYS = 7;

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: UserRole[];
  requiresReason: boolean;
  label: string;
  adminLabel?: string;
  variant: "primary" | "success" | "danger" | "warning";
}

export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
      variant: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      variant: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      variant: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
      variant: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
      variant: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
      variant: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
      variant: "success",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
      variant: "warning",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
      variant: "success",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
      variant: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    colorClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Order placed, waiting for admin confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    colorClass: "bg-sky-100 text-sky-800 border-sky-200",
    description: "Order accepted and being prepared for dispatch.",
  },
  SHIPPED: {
    label: "Shipped",
    colorClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Order handed over to courier partner.",
  },
  DELIVERED: {
    label: "Delivered",
    colorClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Order delivered to the customer.",
  },
  CANCELLED: {
    label: "Cancelled",
    colorClass: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Cancelled before shipping.",
  },
  REJECTED: {
    label: "Rejected",
    colorClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Rejected by store administration.",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    colorClass: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Customer requested a return after delivery.",
  },
  RETURNED: {
    label: "Returned",
    colorClass: "bg-teal-100 text-teal-800 border-teal-200",
    description: "Return approved and item received back.",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    colorClass: "bg-red-100 text-red-800 border-red-200",
    description: "Return request was declined by admin.",
  },
};

export function isWithinReturnWindow(deliveredAt?: string | Date | null): boolean {
  if (!deliveredAt) return false;
  const deliveredTime = new Date(deliveredAt).getTime();
  if (Number.isNaN(deliveredTime)) return false;
  const windowMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - deliveredTime <= windowMs;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: string | Date | null
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
      return false;
    }
    return true;
  });
}

export function canTransitionOrder(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: string | Date | null
): { allowed: boolean; rule?: TransitionRule; reason?: string } {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  const matching = rules.find((r) => r.to === nextStatus);

  if (!matching) {
    return {
      allowed: false,
      reason: `Cannot transition order from ${currentStatus} to ${nextStatus}.`,
    };
  }

  if (!matching.allowedRoles.includes(role)) {
    return {
      allowed: false,
      reason: `Role ${role} is not permitted to transition order to ${nextStatus}.`,
    };
  }

  if (nextStatus === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      allowed: false,
      reason: `Return window of ${RETURN_WINDOW_DAYS} days from delivery has expired.`,
    };
  }

  return { allowed: true, rule: matching };
}

export function shouldRestoreStockOnTransition(nextStatus: OrderStatus): boolean {
  return (
    nextStatus === "CANCELLED" ||
    nextStatus === "REJECTED" ||
    nextStatus === "RETURNED"
  );
}
