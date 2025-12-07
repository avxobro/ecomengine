-- Create blog_articles table for storing blog posts
CREATE TABLE IF NOT EXISTS blog_articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    excerpt TEXT,
    content TEXT NOT NULL,
    image_url VARCHAR(500),
    author VARCHAR(100),
    is_featured BOOLEAN DEFAULT false,
    is_published BOOLEAN DEFAULT true,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_blog_articles_store_id ON blog_articles(store_id);
CREATE INDEX IF NOT EXISTS idx_blog_articles_slug ON blog_articles(slug);
CREATE INDEX IF NOT EXISTS idx_blog_articles_is_published ON blog_articles(is_published);
CREATE INDEX IF NOT EXISTS idx_blog_articles_is_featured ON blog_articles(is_featured);
CREATE INDEX IF NOT EXISTS idx_blog_articles_published_at ON blog_articles(published_at DESC);

-- Add comment
COMMENT ON TABLE blog_articles IS 'Stores blog articles for storefronts';

-- Insert one mock blog article for Bubblo
INSERT INTO blog_articles (
    store_id,
    title,
    slug,
    excerpt,
    content,
    image_url,
    author,
    is_featured,
    is_published,
    published_at
) 
SELECT 
    s.id,
    'The Ultimate Guide to Gut Health: What You Need to Know',
    'ultimate-guide-to-gut-health',
    'Your gut microbiome plays a crucial role in your overall health. Discover how prebiotics can transform your wellbeing and why Bubblo is the perfect daily habit.',
    'Your gut microbiome plays a crucial role in your overall health. Discover how prebiotics can transform your wellbeing and why Bubblo is the perfect daily habit.

The human gut is home to trillions of microorganisms that play a vital role in digestion, immune function, and even mental health. Understanding how to support these beneficial bacteria is key to maintaining optimal wellness.

Prebiotics are a type of dietary fiber that feed the good bacteria in your gut. Unlike probiotics, which are live bacteria, prebiotics help the existing bacteria in your gut thrive. This is where Bubblo comes in - our prebiotic sodas provide a delicious way to support your gut health every day.

Regular consumption of prebiotics can lead to improved digestion, better immune function, and even enhanced mood. The key is consistency - making gut health a daily priority rather than an occasional concern.

At Bubblo, we believe that taking care of your gut should be simple, enjoyable, and accessible. That''s why we''ve created a range of zero-sugar, prebiotic sodas that make supporting your microbiome as easy as opening a bottle.

Start your journey to better gut health today with Bubblo.',
    'https://images.pexels.com/photos/8958900/pexels-photo-8958900.jpeg',
    'Dr. Sarah Johnson',
    true,
    true,
    CURRENT_TIMESTAMP
FROM stores s
WHERE s.slug = 'bubblo'
LIMIT 1;







