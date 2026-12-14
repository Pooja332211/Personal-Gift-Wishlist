'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Camera, Plus, Users, Calendar, Image as ImageIcon, Video, Share2, Sparkles, Lock, Globe, Shield } from 'lucide-react';
import ElderBreadcrumb from '@/components/ElderBreadcrumb';
import { FlowerIcon, BotanicalSprig } from '@/components/FloralDecorations';
import MemoryUploadModal from '@/components/MemoryUploadModal';
import ShareAlbumModal from '@/components/ShareAlbumModal';

interface MemoryAlbum {
  id: string;
  title: string;
  description?: string;
  cover_image: string;
  album_type: string;
  album_date: string;
  privacy: string;
  share_token: string;
  total_memories: number;
  total_photos: number;
  total_videos: number;
  total_contributors: number;
  event_title?: string;
  event_slug?: string;
  owner_name?: string;
  user_role: string;
}

export default function MemoriesPage() {
  const [albums, setAlbums] = useState<MemoryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'mine' | 'shared'>('all');
  const [selectedUploadAlbum, setSelectedUploadAlbum] = useState<MemoryAlbum | null>(null);
  const [selectedShareAlbum, setSelectedShareAlbum] = useState<MemoryAlbum | null>(null);

  const fetchAlbums = async () => {
    try {
      const res = await fetch('/api/memories/albums');
      if (res.ok) {
        const data = await res.json();
        setAlbums(data.albums || []);
      }
    } catch (err) {
      console.error('Error loading memory albums:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const filteredAlbums = albums.filter((album) => {
    if (filter === 'mine') return album.user_role === 'owner';
    if (filter === 'shared') return album.user_role !== 'owner';
    return true;
  });

  const getAlbumTypeLabel = (type: string) => {
    const labels: { [k: string]: string } = {
      birthday: 'Birthday Celebration 🎂',
      wedding: 'Wedding Registry 💍',
      anniversary: 'Anniversary Celebration 🥂',
      family_gathering: 'Family Gathering 🏡',
      trip: 'Family Trip & Holiday ✈️',
      festival: 'Festival Celebration ✨',
      graduation: 'Graduation Milestone 🎓',
      baby_celebration: 'Baby Celebration 👶',
      everyday: 'Everyday Memories 🌸',
    };
    return labels[type] || 'Celebration Album ✿';
  };

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Elder-Friendly Breadcrumbs */}
        <ElderBreadcrumb
          items={[{ label: 'Shared Memories 📸' }]}
          backHref="/dashboard"
          backLabel="Back to Home"
        />

        {/* Hero Banner (Scrapbook Elegance) */}
        <div className="relative rounded-3xl bg-gradient-to-br from-floral-petal/70 via-floral-ivory to-floral-peach/30 border border-floral-rose/30 p-6 sm:p-10 shadow-delicate mb-8 overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-floral-petal/80 border border-floral-rose/30 text-floral-berry text-xs font-bold shadow-delicate">
                <FlowerIcon className="w-4 h-4 text-floral-dusty" />
                <span>Family Scrapbook & Shared Albums ✿</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-floral-text">
                Shared Family Memories
              </h1>
              <p className="text-base sm:text-lg text-floral-text/80 leading-relaxed font-normal">
                One beautiful shared album for every celebration. Family, friends, uncles, and aunties can all contribute photos and videos from their phones—no more chasing pictures in WhatsApp chats!
              </p>
            </div>

            {/* Elder-Friendly Big Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-shrink-0">
              <Link
                href="/dashboard/memories/new"
                className="px-6 py-4 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white text-base font-bold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-center flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                <span>Create New Album</span>
              </Link>

              {albums.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedUploadAlbum(albums[0])}
                  className="px-6 py-4 rounded-full bg-white text-floral-text border-2 border-floral-rose/40 text-base font-bold shadow-delicate hover:bg-floral-petal/40 transition-all text-center flex items-center justify-center gap-2"
                >
                  <Camera className="w-5 h-5 text-floral-berry" />
                  <span>Add Photos & Videos</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-2 border-b border-floral-petal/60">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                filter === 'all'
                  ? 'bg-floral-berry text-white shadow-soft'
                  : 'bg-white text-floral-text/70 hover:bg-floral-petal border border-floral-rose/20'
              }`}
            >
              All Albums ({albums.length})
            </button>
            <button
              onClick={() => setFilter('mine')}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                filter === 'mine'
                  ? 'bg-floral-berry text-white shadow-soft'
                  : 'bg-white text-floral-text/70 hover:bg-floral-petal border border-floral-rose/20'
              }`}
            >
              Created by Me ({albums.filter((a) => a.user_role === 'owner').length})
            </button>
            <button
              onClick={() => setFilter('shared')}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                filter === 'shared'
                  ? 'bg-floral-berry text-white shadow-soft'
                  : 'bg-white text-floral-text/70 hover:bg-floral-petal border border-floral-rose/20'
              }`}
            >
              Shared with Me ({albums.filter((a) => a.user_role !== 'owner').length})
            </button>
          </div>
        </div>

        {/* Album Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-3xl bg-floral-petal/30 border border-floral-rose/20" />
            ))}
          </div>
        ) : filteredAlbums.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white/60 rounded-3xl border border-dashed border-floral-rose/40 max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto shadow-delicate">
              <Camera className="w-8 h-8 text-floral-dusty" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-floral-text">
              No Memory Albums Yet
            </h3>
            <p className="text-sm text-floral-text/80 max-w-md mx-auto">
              Start by creating your first shared celebration album! You can invite your family, share a link on WhatsApp, and collect everyone's photos in one place.
            </p>
            <Link
              href="/dashboard/memories/new"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-floral-berry text-white font-bold text-sm shadow-soft hover:bg-floral-dusty transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Album</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAlbums.map((album) => (
              <div
                key={album.id}
                className="group rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate hover:shadow-soft-lg transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Album Cover Photo with Floating Badges */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-taupe-100">
                    <img
                      src={album.cover_image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />

                    {/* Album Type Badge */}
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-floral-ivory/90 backdrop-blur-md text-[11px] font-bold text-floral-berry shadow-delicate">
                      {getAlbumTypeLabel(album.album_type)}
                    </div>

                    {/* Privacy Badge */}
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-ink-950/60 backdrop-blur-md text-[10px] font-semibold text-white flex items-center gap-1">
                      {album.privacy === 'private' ? (
                        <>
                          <Lock className="w-3 h-3 text-floral-rose" />
                          <span>Private</span>
                        </>
                      ) : (
                        <>
                          <Globe className="w-3 h-3 text-floral-sage" />
                          <span>Family Shared</span>
                        </>
                      )}
                    </div>

                    {/* Date on image */}
                    <div className="absolute bottom-3 left-3 text-white text-xs font-semibold flex items-center gap-1.5 drop-shadow-md">
                      <Calendar className="w-3.5 h-3.5 text-floral-petal" />
                      <span>{album.album_date || 'Ongoing Memories'}</span>
                    </div>
                  </div>

                  {/* Album Content */}
                  <div className="p-5 space-y-3">
                    <div className="space-y-1">
                      <h2 className="font-serif text-xl font-bold text-floral-text group-hover:text-floral-berry transition-colors">
                        <Link href={`/dashboard/memories/${album.id}`}>
                          {album.title}
                        </Link>
                      </h2>
                      {album.description && (
                        <p className="text-xs text-floral-text/70 line-clamp-2">
                          {album.description}
                        </p>
                      )}
                    </div>

                    {/* Connected Celebration Link */}
                    {album.event_title && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-floral-petal/60 border border-floral-rose/30 text-[11px] font-bold text-floral-berry">
                        <Sparkles className="w-3 h-3 text-floral-dusty" />
                        <span>Celebration: {album.event_title}</span>
                      </div>
                    )}

                    {/* Stats Strip */}
                    <div className="flex items-center gap-3 pt-1 text-xs text-floral-dusty font-semibold">
                      <span className="flex items-center gap-1">
                        <ImageIcon className="w-3.5 h-3.5" />
                        {album.total_photos || 0} photos
                      </span>
                      {album.total_videos > 0 && (
                        <span className="flex items-center gap-1">
                          <Video className="w-3.5 h-3.5" />
                          {album.total_videos} videos
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {album.total_contributors || 1} contributor{album.total_contributors === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions Bar (Elder-Friendly Buttons) */}
                <div className="p-4 bg-floral-ivory/60 border-t border-floral-petal/80 flex items-center gap-2">
                  <Link
                    href={`/dashboard/memories/${album.id}`}
                    className="flex-1 py-2.5 px-3 rounded-full bg-floral-berry text-white text-xs font-bold text-center shadow-delicate hover:bg-floral-dusty transition-colors"
                  >
                    View Album
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSelectedUploadAlbum(album)}
                    className="py-2.5 px-3 rounded-full bg-floral-petal text-floral-berry border border-floral-rose/40 text-xs font-bold shadow-delicate hover:bg-floral-rose/30 transition-colors flex items-center gap-1"
                    title="Add photos & videos"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Add Photos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedShareAlbum(album)}
                    className="p-2.5 rounded-full bg-white hover:bg-floral-petal border border-floral-rose/30 text-floral-text transition-colors"
                    title="Share album link or QR"
                  >
                    <Share2 className="w-3.5 h-3.5 text-floral-dusty" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Modal */}
        {selectedUploadAlbum && (
          <MemoryUploadModal
            albumId={selectedUploadAlbum.id}
            albumTitle={selectedUploadAlbum.title}
            isOpen={Boolean(selectedUploadAlbum)}
            onClose={() => setSelectedUploadAlbum(null)}
            onUploadSuccess={() => {
              fetchAlbums();
              setSelectedUploadAlbum(null);
            }}
          />
        )}

        {/* Share Modal */}
        {selectedShareAlbum && (
          <ShareAlbumModal
            albumId={selectedShareAlbum.id}
            albumTitle={selectedShareAlbum.title}
            shareToken={selectedShareAlbum.share_token}
            privacy={selectedShareAlbum.privacy}
            isOpen={Boolean(selectedShareAlbum)}
            onClose={() => setSelectedShareAlbum(null)}
            isOwner={selectedShareAlbum.user_role === 'owner'}
            onRefreshContributors={fetchAlbums}
          />
        )}
      </div>
    </div>
  );
}
