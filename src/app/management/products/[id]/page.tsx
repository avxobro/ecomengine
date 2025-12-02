import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import ProductImagesClient from './ProductImagesClient';
import ProductVariantsClient from './ProductVariantsClient';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

  // Fetch product variants with their options
  const variantsResult = await pool.query(
    `SELECT 
      pv.*,
      i.quantity,
      i.reserved,
      COALESCE(
        json_agg(
          json_build_object(
            'option_name', vo.display_name,
            'value', vov.display_value,
            'option_id', vo.id,
            'value_id', vov.id
          ) ORDER BY vo.display_name
        ) FILTER (WHERE vo.id IS NOT NULL),
        '[]'
      ) as options
    FROM product_variants pv
    LEFT JOIN inventory i ON i.product_variant_id = pv.id
    LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
    LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
    LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
    WHERE pv.product_id = $1
    GROUP BY pv.id, i.quantity, i.reserved
    ORDER BY pv.is_default DESC, pv.created_at`,
    [id]
  );

  // Fetch all variant options for the form
  const variantOptionsResult = await pool.query(
    `SELECT 
      vo.*,
      json_agg(
        json_build_object(
          'id', vov.id,
          'value', vov.value,
          'display_value', vov.display_value
        ) ORDER BY vov.display_value
      ) as values
    FROM variant_options vo
    LEFT JOIN variant_option_values vov ON vov.variant_option_id = vo.id
    GROUP BY vo.id
    ORDER BY vo.display_name`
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

      <Tabs defaultValue="variants" className="w-full">
        <TabsList>
          <TabsTrigger value="variants">Variants & Inventory</TabsTrigger>
          <TabsTrigger value="images">Images</TabsTrigger>
        </TabsList>
        
        <TabsContent value="variants">
          <ProductVariantsClient 
            productId={id} 
            initialVariants={variantsResult.rows}
            variantOptions={variantOptionsResult.rows}
          />
        </TabsContent>
        
        <TabsContent value="images">
          <ProductImagesClient productId={id} initialImages={imagesResult.rows} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

