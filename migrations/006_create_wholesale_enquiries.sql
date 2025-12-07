-- Create wholesale_enquiries table for storing wholesale form submissions
CREATE TABLE IF NOT EXISTS wholesale_enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    business_type VARCHAR(100) NOT NULL,
    message TEXT,
    status VARCHAR(50) DEFAULT 'new',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_wholesale_enquiries_store_id ON wholesale_enquiries(store_id);
CREATE INDEX IF NOT EXISTS idx_wholesale_enquiries_status ON wholesale_enquiries(status);
CREATE INDEX IF NOT EXISTS idx_wholesale_enquiries_created_at ON wholesale_enquiries(created_at DESC);

-- Add comment
COMMENT ON TABLE wholesale_enquiries IS 'Stores wholesale enquiry form submissions from store wholesale pages';








