-- Newsletter Members Table
-- Created: 2025-11-26

CREATE TABLE IF NOT EXISTS newsletter_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    opt_in BOOLEAN DEFAULT TRUE NOT NULL,
    store_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_newsletter_members_email ON newsletter_members(email);

-- Create index on store_id for filtering by store
CREATE INDEX IF NOT EXISTS idx_newsletter_members_store_id ON newsletter_members(store_id);

-- Create index on opt_in for filtering active subscribers
CREATE INDEX IF NOT EXISTS idx_newsletter_members_opt_in ON newsletter_members(opt_in);








