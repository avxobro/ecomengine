-- Add address fields to customers table for saved addresses

ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS default_shipping_address JSONB,
ADD COLUMN IF NOT EXISTS default_billing_address JSONB;

-- Customers can save their addresses for future use

