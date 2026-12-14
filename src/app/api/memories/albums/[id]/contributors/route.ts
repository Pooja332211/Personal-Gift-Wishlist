import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb, generateSecureToken } from '@/lib/db';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getAlbumAccess } from '@/lib/memories';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    const access = getAlbumAccess(params.id, user);

    if (!access || !access.canView) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const db = getDb();
    const contributors = db.prepare(`
      SELECT ac.*, u.avatar_url
      FROM album_contributors ac
      LEFT JOIN users u ON ac.user_id = u.id
      WHERE ac.album_id = ?
      ORDER BY ac.created_at ASC
    `).all(access.album.id);

    return NextResponse.json({ contributors });
  } catch (error: any) {
    console.error('Error fetching contributors:', error);
    return NextResponse.json({ error: 'Failed to fetch contributors' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const access = getAlbumAccess(params.id, user);
    if (!access || access.role !== 'owner') {
      return NextResponse.json({ error: 'Only the album owner can invite contributors.' }, { status: 403 });
    }

    const body = await req.json();
    const { email, name, role = 'contributor' } = body;

    const db = getDb();
    const now = new Date().toISOString();
    const inviteToken = generateSecureToken('inv');
    const contribId = 'contrib_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    // Check if user already exists with this email
    let existingUser: any = null;
    if (email) {
      existingUser = db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(email.trim().toLowerCase());
    }

    db.prepare(`
      INSERT INTO album_contributors (
        id, album_id, user_id, email, name, role, invite_token, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
    `).run(
      contribId,
      access.album.id,
      existingUser ? existingUser.id : null,
      email ? email.trim().toLowerCase() : null,
      name ? name.trim() : (existingUser ? existingUser.name : 'Invited Family Member'),
      role === 'viewer' ? 'viewer' : 'contributor',
      inviteToken,
      now,
      now
    );

    const created = db.prepare('SELECT * FROM album_contributors WHERE id = ?').get(contribId);
    return NextResponse.json({ contributor: created }, { status: 201 });
  } catch (error: any) {
    console.error('Error adding contributor:', error);
    return NextResponse.json({ error: 'Failed to invite contributor' }, { status: 500 });
  }
}
