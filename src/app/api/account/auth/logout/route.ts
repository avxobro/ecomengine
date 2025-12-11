import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const shouldLogout = searchParams.get('logout') === 'true';

  if (shouldLogout) {
    const response = NextResponse.redirect('/');
    response.cookies.delete('customer-token');
    return response;
  }

  return NextResponse.json({ success: false, message: 'No logout requested.' });
}

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  response.cookies.delete('customer-token');
  return response;
}
