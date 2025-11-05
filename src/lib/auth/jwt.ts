import { SignJWT, jwtVerify } from 'jose';
import { JWTPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_EXPIRY = '7d';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not set');
}

const secret = new TextEncoder().encode(JWT_SECRET);

export async function generateToken(payload: JWTPayload): Promise<string> {
  const jwt = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(secret);
  
  return jwt;
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    
    // Extract our custom payload properties
    if (payload && typeof payload === 'object' && 'id' in payload && 'email' in payload && 'type' in payload) {
      return {
        id: payload.id as string,
        email: payload.email as string,
        type: payload.type as 'admin' | 'customer',
      };
    }
    
    return null;
  } catch (error) {
    console.error('[JWT] Token verification error:', error instanceof Error ? error.message : error);
    return null;
  }
}

