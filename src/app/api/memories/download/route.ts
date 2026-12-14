import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { getDb } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getAlbumAccess } from '@/lib/memories';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = getCurrentUserFromRequest(req);
    const searchParams = req.nextUrl.searchParams;
    const memoryId = searchParams.get('memory_id');
    const token = searchParams.get('token');

    if (!memoryId) {
      return NextResponse.json({ error: 'Memory ID required' }, { status: 400 });
    }

    const db = getDb();
    const memory = db.prepare('SELECT * FROM memories WHERE id = ?').get(memoryId) as any;

    if (!memory) {
      return NextResponse.json({ error: 'Memory not found' }, { status: 404 });
    }

    const access = getAlbumAccess(memory.album_id, user, token, token);
    if (!access || !access.canView) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    if (memory.file_url.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), 'public', memory.file_url);
      if (!fs.existsSync(filePath)) {
        return NextResponse.json({ error: 'File not found on server' }, { status: 404 });
      }

      const fileBuffer = fs.readFileSync(filePath);
      const ext = path.extname(filePath);
      const downloadName = `${memory.caption ? memory.caption.slice(0, 30).replace(/[^a-zA-Z0-9]/g, '_') : 'giftwish_memory'}${ext}`;

      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Disposition': `attachment; filename="${downloadName}"`,
          'Content-Type': memory.mime_type || 'application/octet-stream',
        },
      });
    }

    // External URL: redirect
    return NextResponse.redirect(memory.file_url);
  } catch (error: any) {
    console.error('Download error:', error);
    return NextResponse.json({ error: 'Failed to download memory' }, { status: 500 });
  }
}
