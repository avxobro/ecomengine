export interface Admin {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  created_at: Date;
  updated_at: Date;
}

export interface Customer {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  phone?: string;
  default_shipping_address?: any;
  default_billing_address?: any;
  created_at: Date;
  updated_at: Date;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  description?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Category {
  id: string;
  store_id: string;
  name: string;
  slug: string;
  parent_id?: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Product {
  id: string;
  store_id: string;
  brand_id?: string;
  category_id?: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  compare_at_price?: number;
  created_at: Date;
  updated_at: Date;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text?: string;
  display_order: number;
  created_at: Date;
}

export interface Inventory {
  id: string;
  product_id: string;
  quantity: number;
  reserved: number;
  created_at: Date;
  updated_at: Date;
}

export interface Order {
  id: string;
  store_id: string;
  customer_id: string;
  order_number: string;
  status: string;
  total_amount: number;
  shipping_address?: any;
  billing_address?: any;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
  created_at: Date;
}

export interface Payment {
  id: string;
  order_id: string;
  stripe_payment_id?: string;
  amount: number;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface Refund {
  id: string;
  payment_id: string;
  amount: number;
  reason?: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface Wishlist {
  id: string;
  customer_id: string;
  product_id: string;
  created_at: Date;
}

export interface Discount {
  id: string;
  store_id: string;
  code: string;
  type: string;
  value: number;
  min_purchase?: number;
  max_uses?: number;
  expires_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface JWTPayload {
  id: string;
  email: string;
  type: 'admin' | 'customer';
}

