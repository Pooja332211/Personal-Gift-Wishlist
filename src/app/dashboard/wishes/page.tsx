'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Gift, Compass, Plus, Sparkles, ExternalLink, Calendar, CheckCircle2, Clock } from 'lucide-react';
import ElderBreadcrumb from '@/components/ElderBreadcrumb';
import { FlowerIcon, BotanicalSprig } from '@/components/FloralDecorations';

export default function MyWishesUnifiedPage() {
  const [activeTab, setActiveTab] = useState<'registry' | 'vision'>('registry');
  const [events, setEvents] = useState<any[]>([]);
  const [recentWishes, setRecentWishes] = useState<any[]>([]);
  const [bucketItems, setBucketItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/dashboard/overview').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/bucket-list').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([dashData, bucketData]) => {
        if (dashData) {
          setEvents(dashData.events || []);
          setRecentWishes(dashData.recentWishes || []);
        }
        if (bucketData) {
          setBucketItems(bucketData.items || []);
        }
      })
      .catch((err) => console.error('Error loading wishes data:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-floral-ivory text-floral-text pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Elder-Friendly Breadcrumbs */}
        <ElderBreadcrumb
          items={[{ label: 'My Wishes & Dreams 🌸' }]}
          backHref="/dashboard"
          backLabel="Back to Home"
        />

        {/* Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-floral-petal/70 via-floral-ivory to-floral-peach/30 border border-floral-rose/30 p-6 sm:p-10 shadow-delicate mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-floral-petal/80 border border-floral-rose/30 text-floral-berry text-xs font-bold">
                <FlowerIcon className="w-4 h-4 text-floral-dusty" />
                <span>Personal Registry & Aspirations ✿</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-floral-text">
                My Wishes & Life Vision
              </h1>
              <p className="text-base sm:text-lg text-floral-text/80 leading-relaxed font-normal">
                Everything you cherish in one sanctuary. Browse your active celebration registries, everyday wishes, travel dreams, and personal aspirations.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/dashboard/bucket-list"
                className="px-6 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry text-white text-base font-bold shadow-soft hover:shadow-soft-lg transition-all text-center flex items-center justify-center gap-2"
              >
                <Compass className="w-5 h-5" />
                <span>Open Full Vision Board</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-3 mb-6 pb-2 border-b border-floral-petal/80">
          <button
            onClick={() => setActiveTab('registry')}
            className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === 'registry'
                ? 'bg-floral-berry text-white shadow-soft'
                : 'bg-white text-floral-text/70 hover:bg-floral-petal border border-floral-rose/20'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Celebration Wishlists ({recentWishes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('vision')}
            className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === 'vision'
                ? 'bg-floral-berry text-white shadow-soft'
                : 'bg-white text-floral-text/70 hover:bg-floral-petal border border-floral-rose/20'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Dreams & Vision Board ({bucketItems.length})</span>
          </button>
        </div>

        {/* Tab 1: Celebration Wishlists */}
        {activeTab === 'registry' && (
          <div className="space-y-8">
            {events.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-floral-text">
                  Active Celebration Registries
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {events.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-5 rounded-3xl bg-white border border-floral-rose/30 shadow-delicate flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-floral-berry bg-floral-petal px-2.5 py-0.5 rounded-full">
                          {ev.event_type}
                        </span>
                        <h3 className="font-serif text-lg font-bold text-floral-text">{ev.title}</h3>
                        <p className="text-xs text-floral-dusty flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{ev.event_date} • {ev.total_items || 0} wishes curated</span>
                        </p>
                      </div>

                      <Link
                        href={`/dashboard/events/${ev.id}/wishlist`}
                        className="px-4 py-2.5 rounded-full bg-floral-petal hover:bg-floral-rose/30 text-floral-berry font-bold text-xs shadow-delicate transition-colors flex-shrink-0"
                      >
                        Manage Wishlist →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pinned Wishes Grid */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-floral-text">
                Recently Pinned Gifts & Items
              </h2>

              {recentWishes.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-floral-rose/40">
                  <p className="font-serif text-lg font-bold text-floral-text">No wishes pinned yet</p>
                  <p className="text-xs text-floral-dusty mt-1">Open an active celebration to add wishes you love.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {recentWishes.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate flex flex-col justify-between"
                    >
                      <div className="aspect-square bg-taupe-100 overflow-hidden relative">
                        {w.image_url ? (
                          <img src={w.image_url} alt={w.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-floral-dusty">
                            <Gift className="w-8 h-8" />
                          </div>
                        )}
                        {w.price && (
                          <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-bold text-xs">
                            ${w.price}
                          </div>
                        )}
                      </div>

                      <div className="p-4 space-y-2">
                        <span className="text-[10px] font-bold uppercase text-floral-dusty bg-floral-petal/60 px-2 py-0.5 rounded-full">
                          {w.category}
                        </span>
                        <h4 className="font-serif text-sm font-bold text-floral-text line-clamp-1">{w.title}</h4>
                        <p className="text-[11px] text-floral-dusty">From: {w.event_title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Vision Board & Dreams */}
        {activeTab === 'vision' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-floral-text">
                  Personal Vision Board & Aspirations
                </h2>
                <p className="text-xs text-floral-dusty">Travel, experiences, and dreams you're planning for.</p>
              </div>
              <Link
                href="/dashboard/bucket-list"
                className="px-5 py-2.5 rounded-full bg-floral-berry text-white text-xs font-bold shadow-delicate hover:bg-floral-dusty transition-all"
              >
                + Pin New Dream
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bucketItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl overflow-hidden bg-white border border-floral-rose/30 shadow-delicate flex flex-col justify-between"
                >
                  {item.image_url && (
                    <div className="aspect-[4/3] bg-taupe-100 overflow-hidden">
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-floral-berry bg-floral-petal px-2.5 py-0.5 rounded-full">
                        {item.category}
                      </span>
                      <span className="text-floral-dusty font-semibold">{item.status}</span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-floral-text">{item.title}</h3>
                    {item.description && (
                      <p className="text-xs text-floral-text/70 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
