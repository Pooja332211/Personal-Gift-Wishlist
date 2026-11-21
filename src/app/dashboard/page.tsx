'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareModal from '@/components/ShareModal';
import {
  Calendar,
  Gift,
  Share2,
  Plus,
  ArrowRight,
  Clock,
  Sparkles,
  ExternalLink,
  ShoppingBag,
  Heart,
  Loader2,
} from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareEvent, setShareEvent] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/events').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([userData, eventsData]) => {
        if (!userData?.user) {
          window.location.href = '/login';
          return;
        }
        setUser(userData.user);
        if (eventsData?.events) setEvents(eventsData.events);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
        </div>
      </div>
    );
  }

  // Calculate overall stats
  const totalGifts = events.reduce((acc, ev) => acc + (ev.total_items || 0), 0);
  const totalReserved = events.reduce((acc, ev) => acc + (ev.total_reserved_count || 0), 0);
  const totalAvailable = Math.max(0, totalGifts - totalReserved);

  // Compute countdown in days
  const getDaysUntil = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today!';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
    return `${diffDays} days away`;
  };

  const primaryEvent = events[0];
  const displayName = user?.name ? `${user.name} ♡` : '♡';

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Dynamic Welcome Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-cream-300">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
              Welcome back, {displayName}
            </h1>
            <p className="text-sm sm:text-base text-taupe-600">
              Let&apos;s make your celebrations a little more special.
            </p>
          </div>

          {/* Quick Actions Header */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <a
              href="/dashboard/events/new"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </a>
            {primaryEvent && (
              <button
                onClick={() => setShareEvent(primaryEvent)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-cream-200 text-ink-900 border border-cream-300 text-xs font-semibold shadow-delicate transition-all"
              >
                <Share2 className="w-4 h-4 text-coral-500" />
                <span>Share Wishlist</span>
              </button>
            )}
          </div>
        </div>

        {/* Wishlist Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate space-y-2">
            <div className="flex items-center justify-between text-taupe-500 text-xs font-semibold uppercase tracking-wider">
              <span>Total Wishlist Items</span>
              <Gift className="w-4 h-4 text-coral-500" />
            </div>
            <p className="font-serif text-4xl font-bold text-ink-950">{totalGifts}</p>
            <p className="text-xs text-taupe-500">Across {events.length} active events</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate space-y-2">
            <div className="flex items-center justify-between text-taupe-500 text-xs font-semibold uppercase tracking-wider">
              <span>Available Gifts</span>
              <ShoppingBag className="w-4 h-4 text-mint-600" />
            </div>
            <p className="font-serif text-4xl font-bold text-ink-950">{totalAvailable}</p>
            <p className="text-xs text-taupe-500">Awaiting guest choice</p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate space-y-2">
            <div className="flex items-center justify-between text-taupe-500 text-xs font-semibold uppercase tracking-wider">
              <span>Reserved Gifts</span>
              <Sparkles className="w-4 h-4 text-lavender-600" />
            </div>
            <p className="font-serif text-4xl font-bold text-coral-600">{totalReserved}</p>
            <p className="text-xs text-taupe-500 italic">
              Guest identities kept secret until the day ♡
            </p>
          </div>
        </div>

        {/* Upcoming Events Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="font-serif text-2xl font-bold text-ink-900">Upcoming Celebrations</h2>
              <p className="text-xs text-taupe-600">Your registries and live guest pages</p>
            </div>
            <a
              href="/dashboard/events"
              className="text-xs font-semibold text-coral-600 hover:text-coral-700 flex items-center gap-1"
            >
              <span>View all events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {events.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 border border-cream-300 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-peach-100 border border-peach-200 text-coral-500 mx-auto flex items-center justify-center">
                <Calendar className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-xl font-bold text-ink-900">No events yet</h3>
                <p className="text-sm text-taupe-600 max-w-sm mx-auto">
                  Create your first celebration (such as your birthday, anniversary, or wedding) to start curating gifts.
                </p>
              </div>
              <a
                href="/dashboard/events/new"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft"
              >
                <Plus className="w-4 h-4" />
                <span>Create my first event</span>
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-3xl border border-cream-300 overflow-hidden shadow-delicate hover:shadow-soft transition-all flex flex-col group"
                >
                  {/* Event Cover Image */}
                  <div className="h-44 relative bg-cream-200 overflow-hidden">
                    {event.cover_image && (
                      <img
                        src={event.cover_image}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    
                    <div className="absolute top-4 left-4">
                      <span className="text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-ink-900 shadow-delicate">
                        {event.event_type}
                      </span>
                    </div>

                    <div className="absolute top-4 right-4">
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-coral-500 text-white shadow-soft flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{getDaysUntil(event.event_date)}</span>
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h3 className="font-serif text-xl font-bold drop-shadow-sm">{event.title}</h3>
                      <p className="text-xs text-white/90 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(event.event_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                        {event.location && <span>• {event.location}</span>}
                      </p>
                    </div>
                  </div>

                  {/* Event details body */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div className="p-3 bg-cream-50 rounded-2xl border border-cream-200">
                        <span className="text-[11px] font-medium text-taupe-500 uppercase tracking-wider block">
                          Wishlist Gifts
                        </span>
                        <span className="font-serif text-2xl font-bold text-ink-900">
                          {event.total_items || 0}
                        </span>
                      </div>
                      <div className="p-3 bg-peach-50 rounded-2xl border border-peach-200">
                        <span className="text-[11px] font-medium text-coral-600 uppercase tracking-wider block">
                          Reserved Gifts
                        </span>
                        <span className="font-serif text-2xl font-bold text-coral-600">
                          {event.total_reserved_count || 0}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2 border-t border-cream-200">
                      <a
                        href={`/dashboard/events/${event.id}/wishlist`}
                        className="flex-1 py-2.5 px-4 rounded-full bg-ink-900 hover:bg-ink-950 text-white text-xs font-semibold text-center transition-colors shadow-delicate"
                      >
                        Manage Wishlist
                      </a>
                      <button
                        onClick={() => setShareEvent(event)}
                        className="p-2.5 rounded-full border border-cream-300 hover:bg-cream-100 text-ink-900 transition-colors"
                        title="Share Wishlist Link & QR Code"
                      >
                        <Share2 className="w-4 h-4 text-coral-500" />
                      </button>
                      <a
                        href={`/w/${event.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-full border border-cream-300 hover:bg-cream-100 text-ink-900 transition-colors"
                        title="Preview Public Guest View"
                      >
                        <ExternalLink className="w-4 h-4 text-taupe-600" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Personal Bucket List Card */}
        <div className="bg-gradient-to-r from-cream-100 via-peach-50 to-cream-100 rounded-3xl p-8 border border-cream-300 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-delicate">
          <div className="space-y-2 text-center sm:text-left">
            <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold flex items-center justify-center sm:justify-start gap-1.5">
              <Heart className="w-3.5 h-3.5 fill-coral-500/20" />
              <span>Private Sanctuary</span>
            </span>
            <h3 className="font-serif text-2xl font-bold text-ink-950">My Personal Bucket List</h3>
            <p className="text-sm text-taupe-600 max-w-lg">
              Places you want to travel, skills to learn, books to read, and dreams you are nurturing outside of specific events.
            </p>
          </div>
          <a
            href="/dashboard/bucket-list"
            className="px-6 py-3 rounded-full bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 text-xs font-semibold shadow-delicate transition-all shrink-0 flex items-center gap-2"
          >
            <span>Open Bucket List</span>
            <ArrowRight className="w-3.5 h-3.5 text-coral-500" />
          </a>
        </div>
      </main>

      {/* Share Modal */}
      {shareEvent && (
        <ShareModal
          isOpen={!!shareEvent}
          onClose={() => setShareEvent(null)}
          event={shareEvent}
        />
      )}

      <Footer />
    </div>
  );
}
