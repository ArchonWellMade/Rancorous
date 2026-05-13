export type User = {
  id: number;
  username: string;
  email: string;
  fullname: string | null;
  phone: string | null;
  address: string | null;
  profile_pic: string | null;
  avatar: string | null;
};

export type Product = {
  id: number;
  name: string;
  description: string | null;
  category: string;
  price: number;
  original_price: number | null;
  image: string;
  badge: string | null;
  stock: number;
  visible: number;
};

export type ProductImage = { id: number; product_id: number; image_path: string; display_order: number };

export type CartRow = { id: number; user_id: number; product_id: number; quantity: number };
export type CartItem = Product & { quantity: number; cart_id?: number };

export type Order = {
  id: number;
  user_id: number;
  order_date: string;
  total_amount: number;
  customer_info: string | null;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  stripe_session_id: string | null;
  tracking_number: string | null;
  item_count: number;
};

export type OrderItem = { id: number; order_id: number; product_id: number; quantity: number; price: number };

export type SessionUser = { id: number; username: string; email: string };
