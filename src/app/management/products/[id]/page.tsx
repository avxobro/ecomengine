import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import ProductImagesClient from './ProductImagesClient';

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  const { id } = await params;

  // Fetch product details
  const productResult = await pool.query(
    `SELECT 
      p.*,
      s.name as store_name
    FROM products p
    LEFT JOIN stores s ON p.store_id = s.id
    WHERE p.id = $1`,
    [id]
  );

  if (productResult.rows.length === 0) {
    redirect('/management/products');
  }

  const product = productResult.rows[0];

  // Fetch product images
  const imagesResult = await pool.query(
    'SELECT * FROM product_images WHERE product_id = $1 ORDER BY display_order, created_at',
    [id]
  );

  return (
    <div className="p-8">
      <div className="mb-8">
        <a
          href="/management/products"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-4"
        >
          ← Back to Products
        </a>
        <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
        <p className="text-gray-600 mt-2">
          {product.store_name} • £{parseFloat(product.price).toFixed(2)}
        </p>
      </div>

      <ProductImagesClient productId={id} initialImages={imagesResult.rows} />
    </div>
  );
}

