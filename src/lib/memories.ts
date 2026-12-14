import { getDb, getTimeOfDay } from './db';
import { AuthUser } from './auth';

export type AlbumRole = 'owner' | 'contributor' | 'viewer' | 'none';

export interface AlbumAccessResult {
  album: any;
  role: AlbumRole;
  canView: boolean;
  canUpload: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isGuest: boolean;
}

export function getAlbumAccess(
  albumIdOrToken: string,
  user: AuthUser | null,
  inviteToken?: string | null,
  shareToken?: string | null
): AlbumAccessResult | null {
  const db = getDb();

  // Find album by ID or share_token
  let album = db.prepare(`
    SELECT a.*, e.title as event_title, e.slug as event_slug, u.name as owner_name, u.email as owner_email
    FROM memory_albums a
    LEFT JOIN events e ON a.event_id = e.id
    LEFT JOIN users u ON a.user_id = u.id
    WHERE a.id = ? OR a.share_token = ?
  `).get(albumIdOrToken, albumIdOrToken) as any;

  if (!album && shareToken) {
    album = db.prepare(`
      SELECT a.*, e.title as event_title, e.slug as event_slug, u.name as owner_name, u.email as owner_email
      FROM memory_albums a
      LEFT JOIN events e ON a.event_id = e.id
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.share_token = ?
    `).get(shareToken) as any;
  }

  if (!album) {
    return null;
  }

  // 1. Is User the Owner?
  if (user && album.user_id === user.id) {
    return {
      album,
      role: 'owner',
      canView: true,
      canUpload: true,
      canEdit: true,
      canDelete: true,
      isGuest: false,
    };
  }

  // 2. Is User an invited contributor in album_contributors?
  if (user) {
    const contributor = db.prepare(`
      SELECT * FROM album_contributors
      WHERE album_id = ? AND (user_id = ? OR email = ?) AND status = 'active'
    `).get(album.id, user.id, user.email) as any;

    if (contributor) {
      const isUploader = contributor.role === 'contributor' || contributor.role === 'owner';
      return {
        album,
        role: contributor.role as AlbumRole,
        canView: true,
        canUpload: isUploader,
        canEdit: false,
        canDelete: false,
        isGuest: false,
      };
    }
  }

  // 3. Does request have a valid invite_token?
  if (inviteToken) {
    const contributor = db.prepare(`
      SELECT * FROM album_contributors
      WHERE album_id = ? AND invite_token = ? AND status = 'active'
    `).get(album.id, inviteToken) as any;

    if (contributor) {
      const isUploader = contributor.role === 'contributor' || contributor.role === 'owner';
      return {
        album,
        role: contributor.role as AlbumRole,
        canView: true,
        canUpload: isUploader,
        canEdit: false,
        canDelete: false,
        isGuest: !user,
      };
    }
  }

  // 4. Is the album shareable via link and accessed via valid share_token?
  const tokenMatches = album.share_token === albumIdOrToken || album.share_token === shareToken;
  if ((album.privacy === 'shared_link' || album.privacy === 'link_only' || album.privacy === 'public') && tokenMatches) {
    const canUpload = Boolean(album.allow_guest_uploads);
    return {
      album,
      role: canUpload ? 'contributor' : 'viewer',
      canView: true,
      canUpload,
      canEdit: false,
      canDelete: false,
      isGuest: true,
    };
  }

  // 5. If album is private, deny access to anyone else
  if (album.privacy === 'private') {
    return {
      album,
      role: 'none',
      canView: false,
      canUpload: false,
      canEdit: false,
      canDelete: false,
      isGuest: true,
    };
  }

  // Deny by default
  return {
    album,
    role: 'none',
    canView: false,
    canUpload: false,
    canEdit: false,
    canDelete: false,
    isGuest: true,
  };
}

export function groupMemoriesTimeline(memories: any[]) {
  // Sort descending by taken_at
  const sorted = [...memories].sort((a, b) => new Date(b.taken_at).getTime() - new Date(a.taken_at).getTime());

  const groups: { [dateKey: string]: { dateDisplay: string; timeSections: { [time: string]: any[] } } } = {};

  for (const m of sorted) {
    const d = new Date(m.taken_at);
    const dateKey = !isNaN(d.getTime()) ? d.toISOString().split('T')[0] : 'undated';
    const dateDisplay = !isNaN(d.getTime())
      ? d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })
      : 'Special Memories';

    const timeOfDay = m.time_of_day || getTimeOfDay(m.taken_at);

    if (!groups[dateKey]) {
      groups[dateKey] = {
        dateDisplay,
        timeSections: {
          morning: [],
          afternoon: [],
          evening: [],
          night: [],
        },
      };
    }

    if (!groups[dateKey].timeSections[timeOfDay]) {
      groups[dateKey].timeSections[timeOfDay] = [];
    }
    groups[dateKey].timeSections[timeOfDay].push(m);
  }

  return Object.keys(groups).map((key) => {
    const entry = groups[key];
    const sections: { timeOfDay: string; title: string; memories: any[] }[] = [];

    const order = ['morning', 'afternoon', 'evening', 'night'];
    const titles: { [k: string]: string } = {
      morning: 'Morning Moments ☀️',
      afternoon: 'Afternoon Gathering 🌸',
      evening: 'Evening Celebration ✨',
      night: 'Late Night Memories 🌙',
    };

    for (const time of order) {
      if (entry.timeSections[time] && entry.timeSections[time].length > 0) {
        sections.push({
          timeOfDay: time,
          title: titles[time] || time,
          memories: entry.timeSections[time],
        });
      }
    }

    return {
      dateKey: key,
      dateDisplay: entry.dateDisplay,
      sections,
      totalMemories: Object.values(entry.timeSections).reduce((acc, list) => acc + list.length, 0),
    };
  });
}
