'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareModal from '@/components/ShareModal';
import { getEventTheme } from '@/lib/eventThemes';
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
  MapPin,
  Compass,
  CheckCircle2,
  ChevronRight,
  Tag,
  Star,
  Layers,
} from 'lucide-react';

const ASPECT_STYLES = [
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[1/1]',
  'aspect-[2/3]',
];

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [recentWishes, setRecentWishes] = useState<any[]>([]);
  const [bucketList, setBucketList] = useState<any[]>([]);
  const [bucketTotal, setBucketTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [shareEvent, setShareEvent] = useState<any>(null);

  useEffect(() => {
    fetch('/api/dashboard/overview')
      .then((res) => {
        if (!res.ok) {
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) {
          setUser(data.user);
          setEvents(data.events || []);
          setRecentWishes(data.recentWishes || []);
          setBucketList(data.bucketList || []);
          setBucketTotal(data.bucketTotal || 0);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
          <p className="text-xs text-taupe-500 font-medium">Opening your inspiration hub...</p>
        </div>
      </div>
    );
  }

  // Calculate overall statistics
  const totalGifts = events.reduce((acc, ev) => acc + (ev.total_items || 0), 0);
  const totalReserved = events.reduce((acc, ev) => acc + (ev.total_reserved_count || 0), 0);
  const totalAvailable = Math.max(0, totalGifts - totalReserved);

  // Time of day greeting
  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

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
    if (diffDays < 0) return `${Math.abs(diffDays)}d ago`;
    return `${diffDays} days away`;
  };

  const primaryEvent = events[0];
  const displayName = user?.name ? `${user.name} ♡` : '♡';

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
        {/* Beautiful Welcome Hub Area */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cream-50 via-peach-50/40 to-lavender-50/40 border border-cream-300 p-6 sm:p-10 shadow-delicate">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-peach-100/50 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-16 w-56 h-56 rounded-full bg-mint-50/70 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-peach-200 text-coral-600 text-xs font-semibold shadow-delicate">
                <Sparkles className="w-3.5 h-3.5 text-coral-500" />
                <span>{getGreetingTime()} • Visual Registry & Discovery</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-ink-950 tracking-tight leading-[1.15]">
                Welcome back, {displayName}
              </h1>
              <p className="text-sm sm:text-base text-taupe-600 font-normal leading-relaxed">
                Your visual space for gifting, dream collections, and celebrations. Pin things you love, explore inspiration, and share with people you cherish.
              </p>
            </div>

            {/* Quick Actions in Welcome Area */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
              <a
                href="/dashboard/events/new"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Plus className="w-4 h-4" />
                <span>Create Celebration</span>
              </a>

              {primaryEvent ? (
                <a
                  href={`/dashboard/events/${primaryEvent.id}/wishlist`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 text-xs sm:text-sm font-semibold shadow-delicate transition-all"
                >
                  <Gift className="w-4 h-4 text-coral-500" />
                  <span>Pin a Wish ♡</span>
                </a>
              ) : (
                <a
                  href="/dashboard/bucket-list"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 text-xs sm:text-sm font-semibold shadow-delicate transition-all"
                >
                  <Compass className="w-4 h-4 text-taupe-600" />
                  <span>Vision Board</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-6 border-t border-cream-200/80">
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-4 border border-cream-200 shadow-delicate">
              <div className="flex items-center justify-between text-taupe-500 text-[11px] font-semibold uppercase tracking-wider mb-1">
                <span>Celebration Boards</span>
                <Calendar className="w-3.5 h-3.5 text-coral-500" />
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">{events.length}</p>
              <p className="text-[11px] text-taupe-500 mt-0.5">Registries</p>
            </div>

            <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-4 border border-cream-200 shadow-delicate">
              <div className="flex items-center justify-between text-taupe-500 text-[11px] font-semibold uppercase tracking-wider mb-1">
                <span>Curated Wishes</span>
                <Gift className="w-3.5 h-3.5 text-butter-600" />
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">{totalGifts}</p>
              <p className="text-[11px] text-taupe-500 mt-0.5">Pinned items</p>
            </div>

            <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-4 border border-cream-200 shadow-delicate">
              <div className="flex items-center justify-between text-taupe-500 text-[11px] font-semibold uppercase tracking-wider mb-1">
                <span>Available</span>
                <ShoppingBag className="w-3.5 h-3.5 text-mint-600" />
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-mint-700">{totalAvailable}</p>
              <p className="text-[11px] text-taupe-500 mt-0.5">Awaiting choice</p>
            </div>

            <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-4 border border-cream-200 shadow-delicate">
              <div className="flex items-center justify-between text-taupe-500 text-[11px] font-semibold uppercase tracking-wider mb-1">
                <span>Reserved</span>
                <Sparkles className="w-3.5 h-3.5 text-lavender-600" />
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-coral-600">{totalReserved}</p>
              <p className="text-[11px] text-taupe-500 italic mt-0.5">Surprise protected ♡</p>
            </div>
          </div>
        </div>

        {/* Section 1: Upcoming Celebrations — Visual Moodboard Cards */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 flex items-center gap-2">
                <span>Celebration Boards</span>
                <span className="text-xs font-sans font-semibold text-coral-600 bg-peach-100 border border-peach-200 px-2.5 py-0.5 rounded-full">
                  {events.length}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-taupe-600">
                Your visual event moodboards, live countdowns, and shareable guest pages.
              </p>
            </div>

            <a
              href="/dashboard/events"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-coral-600 hover:text-coral-700 transition-colors"
            >
              <span>View all collections</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {events.length === 0 ? (
            /* Friendly, Welcoming Empty State */
            <div className="bg-white rounded-3xl p-8 sm:p-12 border border-cream-300 shadow-delicate text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-peach-100 border border-peach-200 text-coral-500 mx-auto flex items-center justify-center shadow-delicate">
                <Calendar className="w-8 h-8" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="font-serif text-2xl font-bold text-ink-900">
                  Create your first celebration moodboard
                </h3>
                <p className="text-sm text-taupe-600 leading-relaxed">
                  Birthdays, weddings, anniversaries, housewarmings, or personal dreams — build a visual wishlist and avoid unwanted duplicates.
                </p>
              </div>

              {/* 3 Step Visual Guide */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto text-left pt-2">
                <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-coral-500 block">
                    Step 1
                  </span>
                  <h4 className="font-serif font-bold text-ink-900 text-sm">Create your event</h4>
                  <p className="text-xs text-taupe-500">Pick a date, title, and theme to start your page.</p>
                </div>
                <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-butter-600 block">
                    Step 2
                  </span>
                  <h4 className="font-serif font-bold text-ink-900 text-sm">Pin gifts you love</h4>
                  <p className="text-xs text-taupe-500">Collect aesthetic photos, links, sizes, and notes.</p>
                </div>
                <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-mint-600 block">
                    Step 3
                  </span>
                  <h4 className="font-serif font-bold text-ink-900 text-sm">Share on WhatsApp</h4>
                  <p className="text-xs text-taupe-500">Guests reserve gifts effortlessly with no duplicate stress.</p>
                </div>
              </div>

              <a
                href="/dashboard/events/new"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create My First Board</span>
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => {
                const theme = getEventTheme(event.event_type);
                return (
                  <div
                    key={event.id}
                    className="bg-white rounded-3xl border border-cream-300 overflow-hidden shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col group"
                  >
                    {/* Event Cover Photo Pin */}
                    <div className="h-52 relative bg-cream-200 overflow-hidden cursor-pointer">
                      {event.cover_image ? (
                        <img
                          src={event.cover_image}
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-cream-100 to-peach-100" />
                      )}
                      
                      <div className={`absolute inset-0 bg-gradient-to-t ${theme.gradientOverlay}`} />

                      {/* Top Badges */}
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-semibold tracking-wider uppercase px-3.5 py-1 rounded-full backdrop-blur-md shadow-delicate border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                          {event.event_type}
                        </span>

                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-ink-900 shadow-delicate flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-coral-500" />
                          <span>{getDaysUntil(event.event_date)}</span>
                        </span>
                      </div>

                      {/* Title over image */}
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <h3 className="font-serif text-2xl font-bold drop-shadow-md line-clamp-1">
                          {event.title}
                        </h3>
                        <p className="text-xs text-white/90 flex flex-wrap items-center gap-2 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-peach-200" />
                            <span>
                              {new Date(event.event_date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <span>•</span>
                              <MapPin className="w-3 h-3 text-peach-200" />
                              <span className="truncate max-w-[140px]">{event.location}</span>
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Event Body & Actions */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="grid grid-cols-2 gap-2.5 text-center">
                        <div className="p-2.5 bg-cream-50 rounded-2xl border border-cream-200">
                          <span className="text-[10px] font-semibold text-taupe-500 uppercase tracking-wider block">
                            Pinned Wishes
                          </span>
                          <span className="font-serif text-2xl font-bold text-ink-900">
                            {event.total_items || 0}
                          </span>
                        </div>
                        <div className="p-2.5 bg-peach-50/70 rounded-2xl border border-peach-200/80">
                          <span className="text-[10px] font-semibold text-coral-600 uppercase tracking-wider block">
                            Reserved (Secret)
                          </span>
                          <span className="font-serif text-2xl font-bold text-coral-600">
                            {event.total_reserved_count || 0}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 pt-2 border-t border-cream-200">
                        <a
                          href={`/dashboard/events/${event.id}/wishlist`}
                          className="flex-1 py-2.5 px-4 rounded-full bg-ink-900 hover:bg-ink-950 text-white text-xs font-semibold text-center transition-colors shadow-delicate"
                        >
                          Open Moodboard
                        </a>
                        <button
                          onClick={() => setShareEvent(event)}
                          className="p-2.5 rounded-full border border-cream-300 hover:bg-cream-100 text-ink-900 transition-colors shadow-delicate"
                          title="Share Link & QR Code"
                        >
                          <Share2 className="w-4 h-4 text-coral-500" />
                        </button>
                        <a
                          href={`/w/${event.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded-full border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors shadow-delicate"
                          title="Preview Public Guest View"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 2: Recently Curated Wishes — Pinterest Masonry Feed */}
        {recentWishes.length > 0 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 flex items-center gap-2">
                  <span>Recently Pinned Wishes</span>
                  <Sparkles className="w-4 h-4 text-coral-500" />
                </h2>
                <p className="text-xs sm:text-sm text-taupe-600">
                  Visual inspiration and gift ideas across your celebration boards.
                </p>
              </div>

              {primaryEvent && (
                <a
                  href={`/dashboard/events/${primaryEvent.id}/wishlist`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-coral-600 hover:text-coral-700 transition-colors"
                >
                  <span>Explore full board</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {/* Pinterest Masonry Columns for Wishes */}
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
              {recentWishes.map((item, idx) => {
                const aspectClass = ASPECT_STYLES[idx % ASPECT_STYLES.length];
                return (
                  <div
                    key={item.id}
                    className="break-inside-avoid group relative bg-white rounded-3xl overflow-hidden border border-cream-300 shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col"
                  >
                    <div className={`relative w-full ${aspectClass} overflow-hidden bg-cream-100`}>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-taupe-400 p-4">
                          <Gift className="w-8 h-8 mb-1" />
                          <span className="text-[10px] font-serif">{item.title}</span>
                        </div>
                      )}

                      {/* Gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                      {/* Priority Tag */}
                      <div className="absolute top-2.5 left-2.5 z-10">
                        {item.priority === 'Must have' ? (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-coral-500 text-white shadow-delicate">
                            Must Have ♡
                          </span>
                        ) : (
                          <span className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-taupe-700 shadow-delicate">
                            {item.priority}
                          </span>
                        )}
                      </div>

                      {/* Category tag */}
                      <div className="absolute bottom-2.5 left-2.5 z-10">
                        <span className="text-[9px] font-medium px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-sm text-taupe-700 shadow-delicate border border-cream-200">
                          {item.category}
                        </span>
                      </div>

                      {/* Hover action button */}
                      <a
                        href={`/dashboard/events/${item.event_id}/wishlist`}
                        className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-white/90 text-ink-900 hover:bg-white shadow-delicate opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                        title="Edit Wish"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      {item.brand && (
                        <span className="text-[9px] uppercase font-bold tracking-wider text-coral-500 block truncate">
                          {item.brand}
                        </span>
                      )}
                      <h4 className="font-serif font-bold text-xs sm:text-sm text-ink-950 line-clamp-1 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-taupe-500 truncate">
                        For: {item.event_title}
                      </p>
                      {item.price && (
                        <p className="text-[11px] font-semibold text-ink-900 pt-0.5">
                          {item.currency || 'USD'} {Number(item.price).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Section 3: Personal Bucket List Vision Board Preview */}
        <div className="bg-gradient-to-r from-cream-100 via-peach-50/70 to-cream-100 rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-delicate space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 fill-coral-500/20" />
                <span>Life Vision Pinboard</span>
              </span>
              <h3 className="font-serif text-2xl font-bold text-ink-950">
                Personal Bucket List
              </h3>
              <p className="text-xs sm:text-sm text-taupe-600 max-w-xl">
                Dream destinations, once-in-a-lifetime adventures, skills to learn, and cherished goals you are nurturing outside of specific celebrations.
              </p>
            </div>

            <a
              href="/dashboard/bucket-list"
              className="px-6 py-3 rounded-full bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 text-xs font-semibold shadow-delicate transition-all shrink-0 flex items-center justify-center gap-2"
            >
              <span>Open Vision Board ({bucketTotal})</span>
              <ArrowRight className="w-3.5 h-3.5 text-coral-500" />
            </a>
          </div>

          {bucketList.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {bucketList.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/95 backdrop-blur-sm rounded-2xl p-3 border border-cream-200 shadow-delicate flex items-center gap-3 group hover:border-coral-300 transition-colors"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover border border-cream-200 shrink-0 group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-peach-50 border border-peach-200 flex items-center justify-center text-coral-500 shrink-0">
                      <Compass className="w-6 h-6" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] uppercase tracking-wider text-taupe-500 font-semibold block">
                      {item.category}
                    </span>
                    <h5 className="font-serif font-bold text-xs text-ink-900 truncate">
                      {item.title}
                    </h5>
                    <span className="text-[10px] text-mint-700 font-medium block truncate mt-0.5">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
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
