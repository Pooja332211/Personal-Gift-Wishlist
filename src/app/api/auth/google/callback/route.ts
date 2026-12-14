import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  const host = req.headers.get('host') || 'localhost:3000';
  const protocol = req.headers.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || `${protocol}://${host}`;
  const redirectUri = `${appUrl}/api/auth/google/callback`;

  if (error) {
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error)}`, appUrl));
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL('/login?error=missing_auth_code', appUrl));
  }

  const storedState = req.cookies.get('google_oauth_state')?.value;
  if (!storedState || storedState !== state) {
    return NextResponse.redirect(new URL('/login?error=invalid_csrf_token', appUrl));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/login?error=google_not_configured', appUrl));
  }

  try {
    // Exchange auth code for Google access token
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const errText = await tokenResponse.text();
      console.error('[Google OAuth] Token exchange error:', errText);
      return NextResponse.redirect(new URL('/login?error=token_exchange_failed', appUrl));
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Fetch user profile from Google UserInfo endpoint
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userInfoResponse.ok) {
      return NextResponse.redirect(new URL('/login?error=user_info_fetch_failed', appUrl));
    }

    const googleUser = await userInfoResponse.json();
    const googleId = googleUser.sub;
    const email = (googleUser.email || '').toLowerCase().trim();
    const name = googleUser.name || email.split('@')[0];
    const picture = googleUser.picture;

    if (!email) {
      return NextResponse.redirect(new URL('/login?error=email_permission_required', appUrl));
    }

    const db = getDb();

    // Check if user exists by google_id or email
    let user = db.prepare('SELECT * FROM users WHERE google_id = ? OR LOWER(email) = ?').get(googleId, email) as any;

    const now = new Date().toISOString();

    if (!user) {
      // Create new user
      const userId = 'usr_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      const placeholderHash = 'oauth_' + crypto.randomUUID();

      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, avatar_url, google_id, currency, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 'USD', ?, ?)
      `).run(userId, name, email, placeholderHash, picture, googleId, now, now);

      user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    } else {
      // Update google_id and avatar if missing
      db.prepare(`
        UPDATE users 
        SET google_id = COALESCE(google_id, ?),
            avatar_url = COALESCE(avatar_url, ?),
            updated_at = ?
        WHERE id = ?
      `).run(googleId, picture, now, user.id);
    }

    // Generate session JWT
    const token = signToken({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar_url: user.avatar_url,
      currency: user.currency,
    });

    const response = NextResponse.redirect(new URL('/dashboard', appUrl));

    response.cookies.set('giftwish_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    // Clear the oauth state cookie
    response.cookies.delete('google_oauth_state');

    return response;
  } catch (err: any) {
    console.error('[Google OAuth] Callback error:', err);
    return NextResponse.redirect(new URL('/login?error=oauth_internal_error', appUrl));
  }
}
