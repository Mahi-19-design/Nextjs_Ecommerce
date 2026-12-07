export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export type UserRole = "USER" | "ADMIN";

export interface StatusHistoryEntry {
  status: OrderStatus;
  changedBy: string;
  changedByName?: string;
  role: UserRole;
  note?: string;
  changedAt: string;
}

export interface OrderItemSnapshot {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  user: string | { _id: string; name: string; email: string };
  items: OrderItemSnapshot[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}
