-- Add shipping and billing address columns to orders table

ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS shipping_address JSONB,
ADD COLUMN IF NOT EXISTS billing_address JSONB;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);

