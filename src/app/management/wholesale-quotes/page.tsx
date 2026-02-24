import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import WholesaleQuotesClient from './WholesaleQuotesClient';

export default async function WholesaleQuotesPage() {
    const token = await getAdminCookie();

    if (!token) {
        redirect('/management/login');
    }

    const admin = await verifyToken(token);

    if (!admin) {
        redirect('/management/login');
    }

    return (
        <div className="p-8">
            <WholesaleQuotesClient />
        </div>
    );
}
