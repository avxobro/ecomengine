import pool from '@/lib/db';
import ProductsCatalog from '@/components/wholesale/ProductsCatalog';

export default async function WholesaleProductsPage() {
    // Get all wholesale products with images
    const productsResult = await pool.query(
        `SELECT p.*, b.name as brand_name, c.name as category_name,
            (SELECT pi.url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.display_order ASC, pi.created_at ASC LIMIT 1) as image_url
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.is_wholesale = true
     ORDER BY p.name`
    );

    // Get the store_id from the first product (they should all be same store)
    const storeId = productsResult.rows.length > 0 ? productsResult.rows[0].store_id : null;

    return (
        <div className="p-6 lg:p-10">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white tracking-tight">Products</h1>
                <p className="text-white/40 mt-1 text-sm">Browse our wholesale catalog and request a quote</p>
            </div>
            <ProductsCatalog products={productsResult.rows} storeId={storeId} />
        </div>
    );
}
