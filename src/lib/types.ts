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
  vat_rate?: number;
  vat_number?: string;
  vat_registered?: boolean;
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
  is_subscription_eligible?: boolean;
  subscription_6pack_price?: number;
  subscription_12pack_price?: number;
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

export interface VariantOption {
  id: string;
  name: string;
  display_name: string;
  created_at: Date;
}

export interface VariantOptionValue {
  id: string;
  variant_option_id: string;
  value: string;
  display_value: string;
  created_at: Date;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  price: number;
  compare_at_price?: number;
  is_default: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProductVariantOption {
  id: string;
  product_variant_id: string;
  variant_option_value_id: string;
  created_at: Date;
}

export interface Inventory {
  id: string;
  product_variant_id: string;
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
  tracking_number?: string;
  carrier_code?: string;
  shipped_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_variant_id?: string;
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

// Subscription Types
export interface SubscriptionPlan {
  id: string;
  store_id: string;
  product_id: string;
  name: string;
  description?: string;
  pack_size: number; // Store-specific: Bubblo (4, 12), Fonzo (6, 18, 24)
  interval_days: number; // 15 or 30
  price: number;
  stripe_price_id?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Subscription {
  id: string;
  store_id: string;
  customer_id: string;
  subscription_plan_id: string;
  stripe_subscription_id: string;
  stripe_customer_id?: string;
  status: 'active' | 'paused' | 'cancelled' | 'past_due' | 'unpaid' | 'trialing';
  quantity: number;
  current_period_start: Date;
  current_period_end: Date;
  cancel_at_period_end: boolean;
  cancelled_at?: Date;
  shipping_address?: any;
  created_at: Date;
  updated_at: Date;
}

export interface SubscriptionItem {
  id: string;
  subscription_id: string;
  product_id: string;
  quantity: number;
  price_at_subscription: number;
  created_at: Date;
}

export interface SubscriptionHistory {
  id: string;
  subscription_id: string;
  event_type: string;
  event_data?: any;
  created_at: Date;
}

export interface SubscriptionOrder {
  id: string;
  subscription_id: string;
  order_id: string;
  delivery_date: Date;
  created_at: Date;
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
  name?: string;
  type: 'admin' | 'customer';
}

