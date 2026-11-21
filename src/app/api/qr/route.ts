import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const text = searchParams.get('text');

  if (!text) {
    return NextResponse.json({ error: 'Text parameter is required' }, { status: 400 });
  }

  try {
    const dataUrl = await QRCode.toDataURL(text, {
      width: 400,
      margin: 2,
      color: {
        dark: '#3D332D',
        light: '#FDFCFB',
      },
    });

    return NextResponse.json({ dataUrl });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to generate QR code' }, { status: 500 });
  }
}
