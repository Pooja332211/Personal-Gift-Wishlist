import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/db';
import { sendOtpEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    const db = getDb();
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000).toISOString();

    // Rate limiting: max 3 requests per 5 minutes
    const recentCount = db.prepare(`
      SELECT COUNT(*) as count FROM email_verification_codes 
      WHERE email = ? AND created_at > ?
    `).get(cleanEmail, fiveMinutesAgo) as { count: number };

    if (recentCount && recentCount.count >= 4) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a few minutes before requesting another code.' },
        { status: 429 }
      );
    }

    // Generate cryptographically random 6-digit numeric OTP
    const code = crypto.randomInt(100000, 999999).toString();
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString(); // 10 minutes TTL
    const otpId = 'otp_' + crypto.randomUUID().replace(/-/g, '');

    // Invalidate prior pending codes for this email
    db.prepare('DELETE FROM email_verification_codes WHERE email = ?').run(cleanEmail);

    // Save code
    db.prepare(`
      INSERT INTO email_verification_codes (id, email, code_hash, expires_at, attempts, created_at)
      VALUES (?, ?, ?, ?, 0, ?)
    `).run(otpId, cleanEmail, codeHash, expiresAt, now.toISOString());

    // Dispatch email
    const delivery = await sendOtpEmail({ email: cleanEmail, code });

    return NextResponse.json({
      success: true,
      emailSent: delivery.delivered,
      devMode: delivery.devMode,
      message: "We've sent a 6-digit verification code to your email.",
    });
  } catch (error: any) {
    console.error('OTP Send error:', error);
    return NextResponse.json(
      { error: 'Failed to process verification code request' },
      { status: 500 }
    );
  }
}
