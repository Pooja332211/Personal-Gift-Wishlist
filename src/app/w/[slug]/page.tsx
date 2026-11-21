'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReserveGiftModal from '@/components/ReserveGiftModal';
import {
  Heart,
  Calendar,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Gift,
  Sparkles,
  Loader2,
  Lock,
  ArrowUpDown,
  Tag,
} from 'lucide-react';

export default function GuestWishlistPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBudget, setSelectedBudget] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Reservation Modal
  const [reservingItem, setReservingItem] = useState<any>(null);

  const fetchWishlist = async () => {
    if (!slug) return;
    try {
      const res = await fetch(`/api/public/event/${slug}`);
      if (!res.ok) {
        setError('Wishlist not found or registry is currently private.');
        return;
      }
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError('Failed to load wishlist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [slug]);

  // Live countdown calculation
  const countdown = useMemo(() => {
    if (!data?.event?.event_date) return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(data.event.event_date);
    eventDate.setHours(0, 0, 0, 0);
    const diff = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today!';
    if (diff === 1) return 'Tomorrow';
    if (diff < 0) return 'Event was celebrated';
    return `${diff} days away`;
  }, [data?.event?.event_date]);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    if (!data?.items) return [];

    return data.items
      .filter((item: any) => {
        // Only available filter
        if (onlyAvailable && item.is_reserved) return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title?.toLowerCase().includes(q);
          const matchBrand = item.brand?.toLowerCase().includes(q);
          const matchNotes = item.personal_notes?.toLowerCase().includes(q);
          if (!matchTitle && !matchBrand && !matchNotes) return false;
        }

        // Category filter
        if (selectedCategory !== 'All' && item.category !== selectedCategory) {
          return false;
        }

        // Budget filter
        if (selectedBudget !== 'All') {
          const p = item.price || 0;
          if (selectedBudget === 'under50' && p > 50) return false;
          if (selectedBudget === '50to100' && (p < 50 || p > 100)) return false;
          if (selectedBudget === '100to250' && (p < 100 || p > 250)) return false;
          if (selectedBudget === '250plus' && p < 250) return false;
        }

        return true;
      })
      .sort((a: any, b: any) => {
        if (sortBy === 'price-low') {
          return (a.price || 0) - (b.price || 0);
        }
        if (sortBy === 'price-high') {
          return (b.price || 0) - (a.price || 0);
        }
        if (sortBy === 'priority') {
          const weights: Record<string, number> = { 'Must have': 3, 'Would love': 2, 'Just an idea': 1 };
          return (weights[b.priority] || 0) - (weights[a.priority] || 0);
        }
        return (a.sort_order || 0) - (b.sort_order || 0);
      });
  }, [data?.items, searchQuery, selectedCategory, selectedBudget, sortBy, onlyAvailable]);

  // Extract unique categories from items
  const availableCategories = useMemo(() => {
    if (!data?.items) return ['All'];
    const cats = new Set<string>();
    data.items.forEach((i: any) => {
      if (i.category) cats.add(i.category);
    });
    return ['All', ...Array.from(cats)];
  }, [data?.items]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-cream-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div className="bg-white rounded-3xl p-10 max-w-md border border-cream-300 shadow-delicate space-y-4">
            <div className="w-14 h-14 rounded-full bg-blush-100 text-rose-500 mx-auto flex items-center justify-center">
              <Gift className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink-950">Wishlist Not Found</h2>
            <p className="text-sm text-taupe-600">{error || 'This link may have expired or is not public.'}</p>
            <a
              href="/"
              className="inline-block px-6 py-2.5 rounded-full bg-rose-500 text-white text-xs font-semibold shadow-soft"
            >
              Back to Home
            </a>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const { event, items } = data;
  const ownerName = event.owner_name || 'Pooja';
  const availableCount = items.filter((i: any) => !i.is_reserved).length;

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      {/* Hero Banner Header */}
      <section className="relative bg-cream-200/50 border-b border-cream-300/80 pt-10 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-300 shadow-soft-xl relative overflow-hidden space-y-6">
            {/* Top Event Cover Image */}
            {event.cover_image && (
              <div className="h-48 sm:h-64 -mx-6 -mt-6 sm:-mx-10 sm:-mt-10 relative overflow-hidden bg-cream-200 mb-6">
                <img
                  src={event.cover_image}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-semibold tracking-wider uppercase px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-ink-900 shadow-delicate">
                    {event.event_type} Wishlist
                  </span>
                </div>

                <div className="absolute top-4 right-4">
                  <span className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-rose-500 text-white shadow-soft flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{countdown}</span>
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="flex items-center gap-2 mb-1">
                    {event.owner_avatar && (
                      <img
                        src={event.owner_avatar}
                        alt={ownerName}
                        className="w-7 h-7 rounded-full object-cover border border-white/60 shadow-delicate"
                      />
                    )}
                    <span className="text-xs font-medium text-white/90">{ownerName}&apos;s Registry</span>
                  </div>
                  <h1 className="font-serif text-2xl sm:text-4xl font-bold drop-shadow-md">
                    {event.title}
                  </h1>
                </div>
              </div>
            )}

            {/* Event Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-cream-200 text-xs text-taupe-600">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 font-medium">
                  <Calendar className="w-4 h-4 text-rose-500" />
                  <span>
                    {new Date(event.event_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </span>
                {event.location && (
                  <>
                    <span>•</span>
                    <span>{event.location}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 bg-blush-50 px-3 py-1 rounded-full border border-blush-200">
                <Gift className="w-3.5 h-3.5" />
                <span>{availableCount} gifts currently available</span>
              </div>
            </div>

            {/* Personalized Welcome Note */}
            <div className="space-y-3">
              <div className="bg-blush-50/60 p-5 rounded-2xl border border-blush-200/80 space-y-2">
                <p className="font-serif italic text-base sm:text-lg text-ink-950 leading-relaxed">
                  &quot;{event.welcome_message}&quot;
                </p>
                <span className="text-xs font-semibold text-rose-600 block text-right">— With love, {ownerName} ♡</span>
              </div>

              {/* Comforting presence note */}
              <p className="text-xs sm:text-sm text-center text-taupe-600 font-medium pt-1">
                Your presence is the greatest gift. Please don&apos;t feel obligated to buy anything.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Browse Section */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Search & Filters Toolbar */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-cream-300 shadow-delicate space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search gifts by name, brand, notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs sm:text-sm focus:border-rose-400 focus:bg-white outline-none transition-all"
              />
            </div>

            {/* Budget filter */}
            <div className="sm:col-span-3">
              <select
                value={selectedBudget}
                onChange={(e) => setSelectedBudget(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs focus:border-rose-400 focus:bg-white outline-none"
              >
                <option value="All">All Budgets</option>
                <option value="under50">Under $50</option>
                <option value="50to100">$50 to $100</option>
                <option value="100to250">$100 to $250</option>
                <option value="250plus">$250+</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="sm:col-span-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs focus:border-rose-400 focus:bg-white outline-none"
              >
                <option value="default">Default Order</option>
                <option value="price-low">Price: Lowest first</option>
                <option value="price-high">Price: Highest first</option>
                <option value="priority">Priority: Must haves first</option>
              </select>
            </div>
          </div>

          {/* Category Pills & Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-cream-200">
            {/* Category horizontal scroll/pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-3.5 py-1.5 rounded-full transition-all font-medium ${
                    selectedCategory === cat
                      ? 'bg-ink-900 text-white shadow-delicate'
                      : 'bg-cream-100 hover:bg-cream-200 text-taupe-700 border border-cream-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Only available switch */}
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-taupe-700 select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded text-rose-500 focus:ring-rose-400"
              />
              <span>Show available gifts only</span>
            </label>
          </div>
        </div>

        {/* Gift Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-cream-300 text-center space-y-3 max-w-md mx-auto my-6">
            <Gift className="w-10 h-10 text-taupe-400 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-ink-950">No matching gifts found</h3>
            <p className="text-xs text-taupe-600">
              Try adjusting your search query, budget filter, or category selection.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedBudget('All');
                setOnlyAvailable(false);
              }}
              className="text-xs font-semibold text-rose-600 underline"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item: any) => {
              const isReserved = item.is_reserved;

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-3xl border overflow-hidden shadow-delicate hover:shadow-soft transition-all flex flex-col justify-between ${
                    isReserved ? 'border-cream-300 bg-cream-50/60 opacity-90' : 'border-cream-300'
                  }`}
                >
                  <div>
                    {/* Gift Image */}
                    <div className="h-56 relative bg-cream-100 overflow-hidden">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className={`w-full h-full object-cover transition-transform duration-500 ${
                            isReserved ? 'grayscale-[25%]' : 'hover:scale-105'
                          }`}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-taupe-400">
                          <Gift className="w-10 h-10 mb-1" />
                          <span className="text-xs font-medium">No photo</span>
                        </div>
                      )}

                      {/* Priority Tag */}
                      <div className="absolute top-3 left-3">
                        <span
                          className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-delicate ${
                            item.priority === 'Must have'
                              ? 'bg-rose-500 text-white'
                              : item.priority === 'Would love'
                              ? 'bg-blush-100 text-rose-700 border border-blush-300'
                              : 'bg-white/90 backdrop-blur-sm text-taupe-700 border border-cream-300'
                          }`}
                        >
                          {item.priority}
                        </span>
                      </div>

                      {/* Reserved Overlay Badge */}
                      {isReserved && (
                        <div className="absolute inset-0 bg-ink-950/30 backdrop-blur-[1px] flex items-center justify-center p-4">
                          <div className="bg-white/95 px-4 py-2.5 rounded-2xl shadow-soft-lg border border-cream-300 text-center">
                            <span className="text-xs font-bold text-ink-900 flex items-center gap-1.5 justify-center">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Already reserved ♡</span>
                            </span>
                            <span className="text-[10px] text-taupe-500 block mt-0.5">
                              Another guest is taking care of this gift!
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="p-5 space-y-3">
                      <div>
                        {item.brand && (
                          <span className="text-[10px] uppercase font-bold tracking-wider text-rose-500 block truncate">
                            {item.brand}
                          </span>
                        )}
                        <h3 className="font-serif text-lg font-bold text-ink-950 line-clamp-2 mt-0.5">
                          {item.title}
                        </h3>
                        {item.price && (
                          <p className="text-base font-bold text-ink-950 mt-1">
                            {item.currency || 'USD'} ${item.price}
                          </p>
                        )}
                      </div>

                      {/* Description if present */}
                      {item.description && (
                        <p className="text-xs text-taupe-600 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {/* Preferences tag pills */}
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-200 text-taupe-700 font-medium">
                          {item.category}
                        </span>
                        {item.color_preference && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-200 text-taupe-700">
                            Color: {item.color_preference}
                          </span>
                        )}
                        {item.size_preference && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-200 text-taupe-700">
                            Size: {item.size_preference}
                          </span>
                        )}
                        {item.scent_or_flavor && (
                          <span className="px-2 py-0.5 bg-cream-100 rounded-md border border-cream-200 text-taupe-700">
                            Scent: {item.scent_or_flavor}
                          </span>
                        )}
                      </div>

                      {/* Pooja's personal note */}
                      {item.personal_notes && (
                        <div className="p-2.5 bg-blush-50/70 rounded-xl border border-blush-200/70 text-xs italic text-taupe-700">
                          &quot;{item.personal_notes}&quot;
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className="p-5 pt-2 border-t border-cream-200/80 flex items-center gap-2">
                    {item.product_url && (
                      <a
                        href={item.product_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 rounded-2xl border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors shrink-0"
                        title="View item on store website"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}

                    {!isReserved ? (
                      <button
                        onClick={() => setReservingItem(item)}
                        className="flex-1 py-3 px-4 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                      >
                        <Heart className="w-3.5 h-3.5 fill-white" />
                        <span>I&apos;ll get this gift ♡</span>
                      </button>
                    ) : (
                      <button
                        disabled
                        className="flex-1 py-3 px-4 rounded-2xl bg-cream-200 text-taupe-500 text-xs font-semibold cursor-not-allowed border border-cream-300 flex items-center justify-center gap-1.5"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Already reserved ♡</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Guest Help Footer */}
        <div className="p-6 bg-white rounded-3xl border border-cream-300 text-center space-y-2 max-w-xl mx-auto shadow-delicate">
          <p className="text-xs text-taupe-600">
            Already reserved a gift and need to cancel or update your note?
          </p>
          <a
            href="/reserve/manage"
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline"
          >
            Manage or cancel your existing reservation
          </a>
        </div>
      </main>

      {/* Reservation Modal */}
      {reservingItem && (
        <ReserveGiftModal
          isOpen={!!reservingItem}
          onClose={() => setReservingItem(null)}
          onSuccess={fetchWishlist}
          item={reservingItem}
          ownerName={ownerName}
        />
      )}

      <Footer />
    </div>
  );
}
