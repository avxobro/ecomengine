import { NextResponse } from 'next/server';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET() {
  try {
    const token = await getCustomerCookie();
    
    if (!token) {
      return NextResponse.json({ authenticated: false });
    }

    const verified = await verifyToken(token);
    
    return NextResponse.json({ authenticated: !!verified });
  } catch (error) {
    return NextResponse.json({ authenticated: false });
  }
}








