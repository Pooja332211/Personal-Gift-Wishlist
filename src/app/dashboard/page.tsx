'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareModal from '@/components/ShareModal';
import { getEventTheme } from '@/lib/eventThemes';
import {
  FlowerIcon,
  BotanicalSprig,
  FloralCorner,
  FloralDivider,
} from '@/components/FloralDecorations';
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
  Camera,
  Image as ImageIcon,
  Users,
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
  const [recentAlbums, setRecentAlbums] = useState<any[]>([]);
  const [recentMemories, setRecentMemories] = useState<any[]>([]);
  const [totalAlbumsCount, setTotalAlbumsCount] = useState<number>(0);
  const [totalMemoriesCount, setTotalMemoriesCount] = useState<number>(0);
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
          setRecentAlbums(data.recentAlbums || []);
          setRecentMemories(data.recentMemories || []);
          setTotalAlbumsCount(data.totalAlbumsCount || 0);
          setTotalMemoriesCount(data.totalMemoriesCount || 0);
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
    <div className="min-h-screen bg-floral-ivory flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-12">
        {/* Beautiful Welcome Hub Area */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-floral-petal/40 to-floral-lavender/30 border border-floral-petal p-6 sm:p-10 shadow-delicate">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-floral-petal/50 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-16 w-56 h-56 rounded-full bg-floral-sage/50 blur-2xl pointer-events-none" />

          {/* Delicate corner flourishes */}
          <FloralCorner className="absolute top-4 right-4 w-20 h-20 text-floral-rose/30 pointer-events-none hidden sm:block" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-floral-rose/30 text-floral-berry text-xs font-semibold shadow-delicate">
                <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
                <span>{getGreetingTime()} • Make room for wishes to bloom ♡</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-floral-text tracking-tight leading-[1.15]">
                Welcome back, {displayName}
              </h1>
              <p className="text-sm sm:text-base text-floral-text/80 font-normal leading-relaxed">
                Your botanical sanctuary for gifting, dream collections, and celebrations. Pin treasures you love, explore inspiration, and share with people you cherish.
              </p>
            </div>

            {/* Quick Actions in Welcome Area */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
              <a
                href="/dashboard/events/new"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Plus className="w-4 h-4" />
                <span>Create Celebration</span>
              </a>

              {primaryEvent ? (
                <a
                  href={`/dashboard/events/${primaryEvent.id}/wishlist`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text border border-floral-petal text-xs sm:text-sm font-semibold shadow-delicate transition-all"
                >
                  <FlowerIcon className="w-4 h-4 text-floral-dusty" />
                  <span>Pin a Wish ♡</span>
                </a>
              ) : (
                <a
                  href="/dashboard/bucket-list"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text border border-floral-petal text-xs sm:text-sm font-semibold shadow-delicate transition-all"
                >
                  <Compass className="w-4 h-4 text-floral-dusty" />
                  <span>Vision Board</span>
                </a>
              )}

              <a
                href="/dashboard/memories"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-floral-petal hover:bg-floral-rose/30 text-floral-berry border border-floral-rose/30 text-xs sm:text-sm font-semibold shadow-delicate transition-all"
              >
                <Camera className="w-4 h-4 text-floral-berry" />
                <span>Memories 📸</span>
              </a>
            </div>
          </div>

          {/* Organic Lifestyle Sanctuary Stats */}
          <div className="mt-8 pt-6 border-t border-floral-petal flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-floral-petal text-floral-text font-semibold shadow-delicate">
                <Calendar className="w-3.5 h-3.5 text-floral-dusty" />
                <span>{events.length} {events.length === 1 ? 'Celebration Board' : 'Celebration Boards'}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-floral-petal text-floral-text font-semibold shadow-delicate">
                <Gift className="w-3.5 h-3.5 text-amber-600" />
                <span>{totalGifts} Curated Wishes</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-floral-sage text-floral-botanical font-semibold shadow-delicate">
                <ShoppingBag className="w-3.5 h-3.5 text-floral-botanical" />
                <span>{totalAvailable} Available</span>
              </span>

              {totalReserved > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-floral-petal backdrop-blur-md border border-floral-rose/40 text-floral-berry font-semibold shadow-delicate">
                  <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
                  <span>{totalReserved} Secret {totalReserved === 1 ? 'Surprise' : 'Surprises'} Protected ♡</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-floral-petal text-floral-text font-semibold shadow-delicate">
                <Camera className="w-3.5 h-3.5 text-floral-berry" />
                <span>{totalAlbumsCount} Family {totalAlbumsCount === 1 ? 'Album' : 'Albums'}</span>
              </span>
            </div>

            <p className="text-[11px] text-floral-text/60 font-medium hidden lg:block">
              Surprises & notes remain hidden until your celebration day ♡
            </p>
          </div>
        </div>

        {/* Spotlight: Primary Celebration Moodboard (if events exist) */}
        {primaryEvent && (
          <div className="relative overflow-hidden rounded-3xl bg-white border border-cream-300 shadow-delicate group hover:shadow-soft-lg transition-all duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Cover Photo Pin */}
              <div className="lg:col-span-5 relative min-h-[220px] sm:min-h-[260px] overflow-hidden bg-cream-200">
                {primaryEvent.cover_image ? (
                  <img
                    src={primaryEvent.cover_image}
                    alt={primaryEvent.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-cream-100 to-peach-100 flex items-center justify-center">
                    <Calendar className="w-12 h-12 text-taupe-400" />
                  </div>
                )}
                <div className={`absolute inset-0 bg-gradient-to-t ${getEventTheme(primaryEvent.event_type).gradientOverlay}`} />

                {/* Badges on Cover */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-semibold tracking-wider uppercase px-3.5 py-1 rounded-full backdrop-blur-md shadow-delicate border ${getEventTheme(primaryEvent.event_type).badgeBg} ${getEventTheme(primaryEvent.event_type).badgeText} ${getEventTheme(primaryEvent.event_type).badgeBorder}`}>
                    Next Celebration
                  </span>

                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-ink-900 shadow-delicate flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-coral-500" />
                    <span>{getDaysUntil(primaryEvent.event_date)}</span>
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-xs text-white/90 font-medium">
                    {new Date(primaryEvent.event_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              {/* Spotlight Details */}
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-peach-100 text-coral-700 border border-peach-200">
                      {primaryEvent.event_type} Registry
                    </span>
                    {primaryEvent.location && (
                      <span className="text-xs text-taupe-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-coral-500" />
                        <span>{primaryEvent.location}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950">
                    {primaryEvent.title}
                  </h3>

                  {primaryEvent.description && (
                    <p className="text-xs sm:text-sm text-taupe-600 line-clamp-2 leading-relaxed">
                      {primaryEvent.description}
                    </p>
                  )}

                  {/* Visual Wish Progress */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-taupe-600">
                        {primaryEvent.total_items || 0} {(primaryEvent.total_items || 0) === 1 ? 'wish pinned' : 'wishes pinned'}
                      </span>
                      <span className="text-coral-600">
                        {primaryEvent.total_reserved_count || 0} reserved by guests ♡
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-cream-200 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-coral-400 to-[#B03362] rounded-full transition-all duration-500"
                        style={{
                          width: `${
                            primaryEvent.total_items
                              ? Math.min(100, Math.round(((primaryEvent.total_reserved_count || 0) / primaryEvent.total_items) * 100))
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Spotlight Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-floral-petal">
                  <a
                    href={`/dashboard/events/${primaryEvent.id}/wishlist`}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all"
                  >
                    <FlowerIcon className="w-4 h-4 text-floral-petal" />
                    <span>Open Moodboard & Pin Wishes</span>
                  </a>

                  <button
                    onClick={() => setShareEvent(primaryEvent)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text border border-floral-petal text-xs sm:text-sm font-semibold shadow-delicate transition-all"
                  >
                    <Share2 className="w-4 h-4 text-floral-dusty" />
                    <span>Share on WhatsApp</span>
                  </button>

                  <a
                    href={`/w/${primaryEvent.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-full bg-floral-petal/50 hover:bg-floral-petal text-floral-dusty hover:text-floral-berry border border-floral-petal transition-colors shadow-delicate"
                    title="Preview Public Guest View"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 1: Upcoming Celebrations — Visual Moodboard Cards */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-floral-text flex items-center gap-2">
                <span>Celebration Boards</span>
                <span className="text-xs font-sans font-semibold text-floral-berry bg-floral-petal border border-floral-rose/30 px-2.5 py-0.5 rounded-full">
                  {events.length}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-floral-text/75">
                Your visual event moodboards, live countdowns, and shareable guest pages.
              </p>
            </div>

            <a
              href="/dashboard/events"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-floral-berry hover:text-plum-900 transition-colors"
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
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#B03362] via-[#C2425A] to-[#8E224B] hover:from-[#8E224B] hover:to-[#B03362] text-white text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all"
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

        {/* Section: Shared Family Memories Hub Preview */}
        <div className="space-y-6">
          <FloralDivider text="Cherished family moments, gathered together." className="my-6" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-floral-text flex items-center gap-2">
                <span>Shared Family Memories</span>
                <span className="text-xs font-sans font-semibold text-floral-berry bg-floral-petal border border-floral-rose/30 px-2.5 py-0.5 rounded-full">
                  {totalMemoriesCount} Moments ✿
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-floral-text/75">
                Every family member and friend contributes photos to one shared album. No more missing pictures!
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="/dashboard/memories/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Album</span>
              </a>

              <a
                href="/dashboard/memories"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-floral-text border border-floral-rose/30 text-xs font-bold shadow-delicate hover:bg-floral-petal transition-all"
              >
                <span>View all ({totalAlbumsCount})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {recentAlbums.length === 0 ? (
            <div className="rounded-3xl p-8 bg-white border border-dashed border-floral-rose/40 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center mx-auto shadow-delicate">
                <Camera className="w-6 h-6 text-floral-dusty" />
              </div>
              <h3 className="font-serif text-lg font-bold text-floral-text">
                No Shared Albums Yet
              </h3>
              <p className="text-xs text-floral-text/70 max-w-sm mx-auto">
                Create a family album for your next gathering or celebration so everyone can easily contribute photos from their phones.
              </p>
              <a
                href="/dashboard/memories/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Family Album</span>
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentAlbums.map((album) => (
                <a
                  key={album.id}
                  href={`/dashboard/memories/${album.id}`}
                  className="rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate hover:shadow-soft-lg transition-all group flex flex-col justify-between"
                >
                  <div className="relative aspect-[4/3] bg-taupe-100 overflow-hidden">
                    <img
                      src={album.cover_image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-floral-ivory/90 backdrop-blur-md text-[10px] font-bold text-floral-berry">
                      {album.album_type.replace(/_/g, ' ')}
                    </div>
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white text-xs font-serif font-bold truncate">
                      {album.title}
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between text-xs font-bold text-floral-dusty">
                    <span className="flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-floral-berry" />
                      {album.total_memories || 0} Photos
                    </span>
                    <span className="text-floral-berry flex items-center gap-1 group-hover:underline">
                      <span>Open Album</span>
                      <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Section 2: Recently Curated Wishes — Pinterest Masonry Feed */}
        {recentWishes.length > 0 && (
          <div className="space-y-6">
            <FloralDivider text="Your wishes, gathered with love." className="my-6" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-floral-text flex items-center gap-2">
                  <span>Recently Pinned Wishes</span>
                  <FlowerIcon className="w-4 h-4 text-floral-dusty" />
                </h2>
                <p className="text-xs sm:text-sm text-floral-text/75">
                  Visual inspiration and gift ideas across your celebration boards.
                </p>
              </div>

              {primaryEvent && (
                <a
                  href={`/dashboard/events/${primaryEvent.id}/wishlist`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-floral-berry hover:text-plum-900 transition-colors"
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
                    className="break-inside-avoid group relative bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col"
                  >
                    <div className={`relative w-full ${aspectClass} overflow-hidden bg-floral-petal/30`}>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-floral-text/40 p-4">
                          <Gift className="w-8 h-8 mb-1" />
                          <span className="text-[10px] font-serif">{item.title}</span>
                        </div>
                      )}

                      {/* Gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                      {/* Priority Tag */}
                      <div className="absolute top-2.5 left-2.5 z-10">
                        {item.priority === 'Must have' ? (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-floral-berry text-white shadow-delicate">
                            Must Have ♡
                          </span>
                        ) : (
                          <span className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-floral-text shadow-delicate border border-floral-petal">
                            {item.priority}
                          </span>
                        )}
                      </div>

                      {/* Category tag */}
                      <div className="absolute bottom-2.5 left-2.5 z-10">
                        <span className="text-[9px] font-medium px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-sm text-floral-text/80 shadow-delicate border border-floral-petal">
                          {item.category}
                        </span>
                      </div>

                      {/* Hover action button */}
                      <a
                        href={`/dashboard/events/${item.event_id}/wishlist`}
                        className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-white/90 text-floral-text hover:bg-white shadow-delicate opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                        title="Edit Wish"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      {item.brand && (
                        <span className="text-[9px] uppercase font-bold tracking-wider text-floral-dusty block truncate">
                          {item.brand}
                        </span>
                      )}
                      <h4 className="font-serif font-bold text-xs sm:text-sm text-floral-text line-clamp-1 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-floral-text/60 truncate">
                        For: {item.event_title}
                      </p>
                      {item.price && (
                        <p className="text-[11px] font-semibold text-floral-text pt-0.5">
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
        <div className="bg-gradient-to-r from-floral-petal/30 via-floral-ivory to-floral-lavender/30 rounded-3xl p-6 sm:p-8 border border-floral-petal shadow-delicate space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-widest text-floral-dusty font-semibold flex items-center gap-1.5">
                <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
                <span>Life Vision Pinboard • Celebrate the moments that blossom</span>
              </span>
              <h3 className="font-serif text-2xl font-bold text-floral-text">
                Personal Bucket List
              </h3>
              <p className="text-xs sm:text-sm text-floral-text/75 max-w-xl">
                Dream destinations, once-in-a-lifetime adventures, skills to learn, and cherished goals you are nurturing outside of specific celebrations.
              </p>
            </div>

            <a
              href="/dashboard/bucket-list"
              className="px-6 py-3 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text border border-floral-petal text-xs font-semibold shadow-delicate transition-all shrink-0 flex items-center justify-center gap-2"
            >
              <span>Open Vision Board ({bucketTotal})</span>
              <ArrowRight className="w-3.5 h-3.5 text-floral-dusty" />
            </a>
          </div>

          {bucketList.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
              {bucketList.map((item) => (
                <a
                  key={item.id}
                  href="/dashboard/bucket-list"
                  className="bg-white rounded-3xl overflow-hidden border border-cream-200 shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col group block"
                >
                  <div className="aspect-[4/5] relative overflow-hidden bg-cream-100">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-peach-50 flex items-center justify-center text-coral-500">
                        <Compass className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5">
                      <span className="text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-ink-900 shadow-delicate">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 space-y-1">
                    <h5 className="font-serif font-bold text-xs sm:text-sm text-ink-900 line-clamp-1 group-hover:text-coral-600 transition-colors">
                      {item.title}
                    </h5>
                    <span className="text-[10px] text-mint-700 font-semibold block truncate">
                      {item.status}
                    </span>
                  </div>
                </a>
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
