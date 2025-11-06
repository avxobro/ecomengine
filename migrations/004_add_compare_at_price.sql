-- Add compare_at_price column to products table for sale pricing

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS compare_at_price DECIMAL(10, 2) DEFAULT NULL;

-- compare_at_price is the original/retail price
-- When set, it will display as: ~~£29.99~~ £19.99
-- When NULL, only the regular price shows

