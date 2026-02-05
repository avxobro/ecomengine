import { notFound, redirect } from 'next/navigation';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import SubscriptionCheckoutForm from './SubscriptionCheckoutForm';

interface SubscriptionCheckoutPageProps {
  params: Promise<{ planId: string }>;
}

export default async function SubscriptionCheckoutPage({ params }: SubscriptionCheckoutPageProps) {
  const { planId } = await params;

  // Verify customer is logged in
  const token = await getCustomerCookie();
  
  if (!token) {
    redirect('/bubblo/account/login');
  }

  const customerAuth = await verifyToken(token);
  
  if (!customerAuth) {
    redirect('/bubblo/account/login');
  }

  // Fetch subscription plan
  const planResult = await pool.query(
    `SELECT sp.*, p.name as product_name, p.slug as product_slug, 
            s.id as store_id, s.name as store_name, s.slug as store_slug
     FROM subscription_plans sp
     JOIN products p ON sp.product_id = p.id
     JOIN stores s ON sp.store_id = s.id
     WHERE sp.id = $1 AND sp.is_active = true`,
    [planId]
  );

  if (planResult.rows.length === 0) {
    notFound();
  }

  const plan = planResult.rows[0];

  // Verify it's for Bubblo store
  if (plan.store_slug !== 'bubblo') {
    notFound();
  }

  // Fetch customer details
  const customerResult = await pool.query(
    'SELECT id, email, name, phone, default_shipping_address, default_billing_address FROM customers WHERE id = $1',
    [customerAuth.id]
  );

  const customer = customerResult.rows[0];

  if (!customer) {
    redirect('/bubblo/account/login');
  }

  return (
    <div className="bg-[#FFFFFF] min-h-screen">
      <div className="bg-[#FFEE3E] py-12 text-center border-b-4 border-[#0F140A]">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-2 uppercase bubblo-heading">
            Subscribe & Save
          </h1>
          <p className="text-xl font-bold text-[#0F140A]">
            {plan.name}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <SubscriptionCheckoutForm 
          plan={plan}
          customer={customer}
        />
      </div>
    </div>
  );
}



