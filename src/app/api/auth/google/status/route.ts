import { NextResponse } from 'next/server';

export async function GET() {
  const isConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CLIENT_ID !== 'YOUR_GOOGLE_CLIENT_ID'
  );

  return NextResponse.json({
    configured: isConfigured,
    provider: 'Google OAuth 2.0',
    help: isConfigured
      ? 'Google Authentication is active.'
      : 'Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local to enable real Google sign-in.',
  });
}
