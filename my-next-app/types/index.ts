export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface ReviewDTO {
  _id: string;
  product: string;
  user: {
    _id: string;
    name: string;
    image?: string;
  };
  rating: number;
  comment: string;
  verifiedPurchase?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserDTO {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "USER" | "ADMIN";
  orderCount?: number;
  createdAt: string;
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}
