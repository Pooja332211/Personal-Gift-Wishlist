import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();
  const profile = db.prepare(`
    SELECT id, name, email, avatar_url, birthday, currency, location, bio, created_at
    FROM users WHERE id = ?
  `).get(user.id);

  return NextResponse.json({ user: profile });
}

export async function PUT(req: NextRequest) {
  const user = getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();
    const { name, avatar_url, birthday, currency, location, bio, current_password, new_password } = data;

    const db = getDb();
    const now = new Date().toISOString();

    // If changing password
    if (new_password) {
      if (!current_password) {
        return NextResponse.json({ error: 'Current password is required to set a new password' }, { status: 400 });
      }
      const fullUser = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as any;
      if (!bcrypt.compareSync(current_password, fullUser.password_hash)) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
      }
      if (new_password.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters' }, { status: 400 });
      }
      const newHash = bcrypt.hashSync(new_password, 10);
      db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newHash, now, user.id);
    }

    db.prepare(`
      UPDATE users
      SET name = COALESCE(?, name),
          avatar_url = COALESCE(?, avatar_url),
          birthday = ?,
          currency = COALESCE(?, currency),
          location = ?,
          bio = ?,
          updated_at = ?
      WHERE id = ?
    `).run(
      name?.trim() || null,
      avatar_url || null,
      birthday || null,
      currency || 'USD',
      location || null,
      bio || null,
      now,
      user.id
    );

    const updatedProfile = db.prepare(`
      SELECT id, name, email, avatar_url, birthday, currency, location, bio, created_at
      FROM users WHERE id = ?
    `).get(user.id);

    return NextResponse.json({ success: true, user: updatedProfile });
  } catch (error: any) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
