import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { getDb } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'giftwish_app_session_secret_2026_secure_key';
const COOKIE_NAME = 'giftwish_session';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  currency?: string;
}

export function signToken(user: AuthUser): string {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
    };
  } catch (err) {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = verifyToken(token);
  if (!verified) return null;

  try {
    const db = getDb();
    const user = db.prepare('SELECT id, name, email, avatar_url, currency FROM users WHERE id = ?').get(verified.id) as any;
    if (!user) return null;
    return user;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
}

export function getCurrentUserFromRequest(req: NextRequest): AuthUser | null {
  const token = req.cookies.get(COOKIE_NAME)?.value || req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  const verified = verifyToken(token);
  if (!verified) return null;

  try {
    const db = getDb();
    const user = db.prepare('SELECT id, name, email, avatar_url, currency FROM users WHERE id = ?').get(verified.id) as any;
    return user || null;
  } catch {
    return null;
  }
}
