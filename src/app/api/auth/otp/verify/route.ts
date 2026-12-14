import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, code, name } = await req.json();

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and verification code are required' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.toString().trim();

    if (!/^\d{6}$/.test(cleanCode)) {
      return NextResponse.json({ error: 'Code must be exactly 6 numeric digits' }, { status: 400 });
    }

    const db = getDb();
    const record = db.prepare(`
      SELECT * FROM email_verification_codes 
      WHERE email = ? 
      ORDER BY created_at DESC 
      LIMIT 1
    `).get(cleanEmail) as any;

    // Safe development testing code support when email delivery service is unconfigured
    const isDevMode = !process.env.RESEND_API_KEY || process.env.NODE_ENV !== 'production';
    const isDevBypassCode = isDevMode && cleanCode === '123456';

    if (!isDevBypassCode) {
      if (!record) {
        return NextResponse.json(
          { error: 'No verification code found. Please request a new code.' },
          { status: 400 }
        );
      }

      // Check expiry
      const nowIso = new Date().toISOString();
      if (record.expires_at < nowIso) {
        db.prepare('DELETE FROM email_verification_codes WHERE email = ?').run(cleanEmail);
        return NextResponse.json(
          { error: 'Verification code has expired. Please request a new code.' },
          { status: 400 }
        );
      }

      // Check attempts
      if (record.attempts >= 5) {
        db.prepare('DELETE FROM email_verification_codes WHERE email = ?').run(cleanEmail);
        return NextResponse.json(
          { error: 'Too many incorrect attempts. Please request a new code.' },
          { status: 400 }
        );
      }

      // Verify hash
      const inputHash = crypto.createHash('sha256').update(cleanCode).digest('hex');
      if (inputHash !== record.code_hash) {
        db.prepare(`
          UPDATE email_verification_codes 
          SET attempts = attempts + 1 
          WHERE id = ?
        `).run(record.id);

        const remainingAttempts = Math.max(0, 4 - record.attempts);
        return NextResponse.json(
          {
            error: `Invalid verification code. ${
              remainingAttempts > 0 ? `${remainingAttempts} attempts remaining.` : 'Code locked.'
            }`,
          },
          { status: 400 }
        );
      }
    } else {
      console.log(`[Giftwish Auth] Verified via development test code for ${cleanEmail}`);
    }

    // Code matched or dev bypass accepted! Delete used code
    db.prepare('DELETE FROM email_verification_codes WHERE email = ?').run(cleanEmail);

    // Find or create user
    let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail) as any;

    if (!user) {
      const userId = 'usr_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      const fallbackName = name?.trim() || cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
      const now = new Date().toISOString();
      const placeholderHash = 'otp_user_' + crypto.randomUUID();

      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, avatar_url, currency, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'USD', ?, ?)
      `).run(
        userId,
        fallbackName,
        cleanEmail,
        placeholderHash,
        `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(fallbackName)}&backgroundColor=fceee9`,
        now,
        now
      );

      user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    } else if (name && name.trim() && user.name !== name.trim() && user.name === cleanEmail.split('@')[0]) {
      db.prepare('UPDATE users SET name = ?, updated_at = ? WHERE id = ?').run(name.trim(), new Date().toISOString(), user.id);
      user.name = name.trim();
    }

    // Issue session JWT token
    const token = signToken({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar_url: user.avatar_url,
      currency: user.currency,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
        currency: user.currency,
        birthday: user.birthday,
        location: user.location,
        bio: user.bio,
      },
    });

    response.cookies.set('giftwish_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error: any) {
    console.error('OTP Verify error:', error);
    return NextResponse.json({ error: 'Failed to verify code' }, { status: 500 });
  }
}
