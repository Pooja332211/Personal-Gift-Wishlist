import { NextResponse } from 'next/server';

export async function GET() {
  const isDevMode = !process.env.RESEND_API_KEY || process.env.NODE_ENV !== 'production';
  return NextResponse.json({
    devMode: isDevMode,
    emailConfigured: Boolean(process.env.RESEND_API_KEY),
  });
}
