'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReserveGiftModal from '@/components/ReserveGiftModal';
import { getEventTheme } from '@/lib/eventThemes';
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
  Tag,
  Coins,
  Eye,
  EyeOff,
  MapPin,
  ChevronDown,
} from 'lucide-react';

const CURRENCY_RATES: Record<string, { symbol: string; rate: number; ranges: { id: string; label: string; min: number; max: number }[] }> = {
  USD: {
    symbol: '$',
    rate: 1.0,
    ranges: [
      { id: 'under50', label: 'Under $50', min: 0, max: 50 },
      { id: '50to100', label: '$50 to $100', min: 50, max: 100 },
      { id: '100to250', label: '$100 to $250', min: 100, max: 250 },
      { id: '250plus', label: '$250+', min: 250, max: Infinity },
    ],
  },
  EUR: {
    symbol: '€',
    rate: 0.92,
    ranges: [
      { id: 'under50', label: 'Under €50', min: 0, max: 50 },
      { id: '50to100', label: '€50 to €100', min: 50, max: 100 },
      { id: '100to250', label: '€100 to €250', min: 100, max: 250 },
      { id: '250plus', label: '€250+', min: 250, max: Infinity },
    ],
  },
  GBP: {
    symbol: '£',
    rate: 0.79,
    ranges: [
      { id: 'under50', label: 'Under £40', min: 0, max: 40 },
      { id: '50to100', label: '£40 to £80', min: 40, max: 80 },
      { id: '100to250', label: '£80 to £200', min: 80, max: 200 },
      { id: '250plus', label: '£200+', min: 200, max: Infinity },
    ],
  },
  INR: {
    symbol: '₹',
    rate: 83.5,
    ranges: [
      { id: 'under50', label: 'Under ₹2,500', min: 0, max: 2500 },
      { id: '50to100', label: '₹2,500 to ₹7,500', min: 2500, max: 7500 },
      { id: '100to250', label: '₹7,500 to ₹18,000', min: 7500, max: 18000 },
      { id: '250plus', label: '₹18,000+', min: 18000, max: Infinity },
    ],
  },
  CAD: {
    symbol: 'CA$',
    rate: 1.36,
    ranges: [
      { id: 'under50', label: 'Under CA$60', min: 0, max: 60 },
      { id: '50to100', label: 'CA$60 to CA$130', min: 60, max: 130 },
      { id: '100to250', label: 'CA$130 to CA$300', min: 130, max: 300 },
      { id: '250plus', label: 'CA$300+', min: 300, max: Infinity },
    ],
  },
  AUD: {
    symbol: 'A$',
    rate: 1.52,
    ranges: [
      { id: 'under50', label: 'Under A$70', min: 0, max: 70 },
      { id: '50to100', label: 'A$70 to A$150', min: 70, max: 150 },
      { id: '100to250', label: 'A$150 to A$350', min: 150, max: 350 },
      { id: '250plus', label: 'A$350+', min: 350, max: Infinity },
    ],
  },
  JPY: {
    symbol: '¥',
    rate: 155.0,
    ranges: [
      { id: 'under50', label: 'Under ¥6,000', min: 0, max: 6000 },
      { id: '50to100', label: '¥6,000 to ¥15,000', min: 6000, max: 15000 },
      { id: '100to250', label: '¥15,000 to ¥35,000', min: 15000, max: 35000 },
      { id: '250plus', label: '¥35,000+', min: 35000, max: Infinity },
    ],
  },
};

export default function GuestWishlistPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Currency & Budget Options
  const [guestCurrency, setGuestCurrency] = useState('USD');
  const [selectedBudgetRange, setSelectedBudgetRange] = useState('all');
  const [showPriceGuide, setShowPriceGuide] = useState(false);

  // Search & Category Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Reservation Modal
  const [reservingItem, setReservingItem] = useState<any>(null);

  const fetchWishlist = async () => {
    if (!slug) return;
    try {
      const res = await fetch(`/api/public/event/${slug}`);
      if (!res.ok) {
        setError('This registry could not be found or has been set to private.');
        return;
      }
      const json = await res.json();
      setData(json);
      if (json.event?.currency && CURRENCY_RATES[json.event.currency]) {
        setGuestCurrency(json.event.currency);
      }
    } catch (err) {
      setError('Unable to load celebration registry.');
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
    if (diff < 0) return 'Celebrated ♡';
    return `${diff} days away`;
  }, [data?.event?.event_date]);

  const activeCurrencyConfig = CURRENCY_RATES[guestCurrency] || CURRENCY_RATES.USD;

  // Filter and sort items
  const filteredItems = useMemo(() => {
    if (!data?.items) return [];

    return data.items
      .filter((item: any) => {
        if (onlyAvailable && item.is_reserved) return false;

        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title?.toLowerCase().includes(q);
          const matchBrand = item.brand?.toLowerCase().includes(q);
          const matchNotes = item.personal_notes?.toLowerCase().includes(q);
          if (!matchTitle && !matchBrand && !matchNotes) return false;
        }

        // Category
        if (selectedCategory !== 'All' && item.category !== selectedCategory) {
          return false;
        }

        // Gentle budget filter (calculated using converted currency)
        if (selectedBudgetRange !== 'all') {
          const range = activeCurrencyConfig.ranges.find((r) => r.id === selectedBudgetRange);
          if (range) {
            const rawPrice = item.price || 0;
            const itemCurrency = item.currency || 'USD';
            const itemRate = (CURRENCY_RATES[itemCurrency] || CURRENCY_RATES.USD).rate;
            const priceInUSD = rawPrice / itemRate;
            const priceInGuestCurrency = priceInUSD * activeCurrencyConfig.rate;

            if (priceInGuestCurrency < range.min || priceInGuestCurrency > range.max) {
              return false;
            }
          }
        }

        return true;
      })
      .sort((a: any, b: any) => {
        if (sortBy === 'priority') {
          const weights: Record<string, number> = { 'Must have': 3, 'Would love': 2, 'Just an idea': 1 };
          return (weights[b.priority] || 0) - (weights[a.priority] || 0);
        }
        return (a.sort_order || 0) - (b.sort_order || 0);
      });
  }, [data?.items, searchQuery, selectedCategory, selectedBudgetRange, activeCurrencyConfig, sortBy, onlyAvailable]);

  // Extract unique categories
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
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
          <p className="text-xs text-taupe-500 font-medium">Opening registry...</p>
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
            <div className="w-16 h-16 rounded-full bg-peach-100 text-coral-500 mx-auto flex items-center justify-center">
              <Gift className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink-950">Registry Not Available</h2>
            <p className="text-sm text-taupe-600">{error || 'This link may have expired or is not public.'}</p>
            <a
              href="/"
              className="inline-block px-7 py-3 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft"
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
  const ownerName = event.owner_name || 'The Host';
  const availableCount = items.filter((i: any) => !i.is_reserved).length;
  const theme = getEventTheme(event.event_type);

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      {/* Hero Celebration Banner */}
      <section className="relative bg-gradient-to-b from-cream-200/60 to-cream-100 border-b border-cream-300/80 pt-6 pb-8 sm:pt-10 sm:pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl sm:rounded-4xl p-5 sm:p-10 border border-cream-300 shadow-soft-xl relative overflow-hidden space-y-6">
            {/* Top Event Cover Image */}
            {event.cover_image && (
              <div className="h-52 sm:h-72 -mx-5 -mt-5 sm:-mx-10 sm:-mt-10 relative overflow-hidden bg-cream-200 mb-6">
                <img
                  src={event.cover_image}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${theme.gradientOverlay}`} />

                {/* Top Badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-semibold tracking-wider uppercase px-3.5 py-1.5 rounded-full backdrop-blur-md shadow-delicate border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                    {event.event_type} Registry
                  </span>

                  <span className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-ink-900 shadow-delicate flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-coral-500" />
                    <span>{countdown}</span>
                  </span>
                </div>

                {/* Event Title and Host Avatar */}
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="flex items-center gap-2 mb-1.5">
                    {event.owner_avatar ? (
                      <img
                        src={event.owner_avatar}
                        alt={ownerName}
                        className="w-7 h-7 rounded-full object-cover border-2 border-white/80 shadow-delicate"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-peach-100 text-coral-600 flex items-center justify-center font-serif font-bold text-xs shadow-delicate">
                        {ownerName.charAt(0)}
                      </div>
                    )}
                    <span className="text-xs font-medium text-white/90 drop-shadow-sm">
                      A celebration with {ownerName} ♡
                    </span>
                  </div>

                  <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold drop-shadow-md leading-tight">
                    {event.title}
                  </h1>
                </div>
              </div>
            )}

            {/* Event Meta Details Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-cream-200 text-xs text-taupe-600">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 font-medium text-ink-900">
                  <Calendar className="w-4 h-4 text-coral-500 shrink-0" />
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
                  <span className="flex items-center gap-1 text-taupe-600">
                    <span>•</span>
                    <MapPin className="w-3.5 h-3.5 text-coral-500 shrink-0" />
                    <span>{event.location}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-mint-700 bg-mint-50 px-3 py-1 rounded-full border border-mint-200">
                <Gift className="w-3.5 h-3.5" />
                <span>{availableCount} gift ideas available</span>
              </div>
            </div>

            {/* Host Welcome Note Card */}
            <div className="bg-peach-50/70 p-5 sm:p-6 rounded-2xl border border-peach-200/80 space-y-2">
              <p className="font-serif italic text-base sm:text-xl text-ink-950 leading-relaxed">
                &ldquo;{event.welcome_message}&rdquo;
              </p>
              <span className="text-xs font-semibold text-coral-600 block text-right font-sans">
                — With love, {ownerName} ♡
              </span>
            </div>

            {/* Comforting, Zero-Pressure Reassurance */}
            <div className="text-center py-1 px-3 bg-cream-50 rounded-2xl border border-cream-200/80">
              <p className="text-xs sm:text-sm text-taupe-700 font-medium leading-relaxed">
                Your presence is the greatest gift. If you&apos;d like to bring something, these are just a few ideas they would love. There&apos;s absolutely no pressure. ♡
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Browse Wishlist Section */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Guest Filter & Search Toolbar */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-cream-300 shadow-delicate space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-taupe-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search gifts by name, brand, or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs sm:text-sm focus:border-coral-400 focus:bg-white outline-none transition-all"
              />
            </div>

            {/* Optional Budget Selector (Requirement 3 & 6: "Sensible budget ranges; allow browsing without selecting a budget") */}
            <div className="sm:col-span-4">
              <select
                value={selectedBudgetRange}
                onChange={(e) => setSelectedBudgetRange(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs sm:text-sm focus:border-coral-400 focus:bg-white outline-none text-ink-900 cursor-pointer"
              >
                <option value="all">Browse all gifts (No budget filter)</option>
                {activeCurrencyConfig.ranges.map((r) => (
                  <option key={r.id} value={r.id}>
                    Budget: {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Currency Selector & Price Guide Toggle */}
            <div className="sm:col-span-3 flex items-center gap-2">
              <select
                value={guestCurrency}
                onChange={(e) => setGuestCurrency(e.target.value)}
                className="flex-1 px-3 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none text-ink-900 cursor-pointer"
                title="Change currency for budget guidance"
              >
                {Object.keys(CURRENCY_RATES).map((curr) => (
                  <option key={curr} value={curr}>
                    Currency: {curr} ({CURRENCY_RATES[curr].symbol})
                  </option>
                ))}
              </select>

              {/* Price guide reveal button */}
              <button
                type="button"
                onClick={() => setShowPriceGuide(!showPriceGuide)}
                className={`p-3 rounded-2xl border text-xs flex items-center justify-center transition-all shrink-0 ${
                  showPriceGuide
                    ? 'bg-butter-100 border-butter-300 text-butter-700 shadow-delicate'
                    : 'bg-cream-100 border-cream-300 text-taupe-600 hover:bg-cream-200'
                }`}
                title={showPriceGuide ? 'Hide price guide' : 'Show price guide'}
              >
                {showPriceGuide ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Category Pills & Availability Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-cream-200">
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

            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-taupe-700 select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded text-coral-500 focus:ring-coral-400"
              />
              <span>Show available only</span>
            </label>
          </div>
        </div>

        {/* Gift Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-cream-300 text-center space-y-3 max-w-md mx-auto my-6 shadow-delicate">
            <Gift className="w-12 h-12 text-taupe-400 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-ink-950">No matching gifts found</h3>
            <p className="text-xs text-taupe-600">
              Try adjusting your search query, budget selection, or category pills.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedBudgetRange('all');
                setOnlyAvailable(false);
              }}
              className="text-xs font-semibold text-coral-600 hover:text-coral-700 underline"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item: any) => {
              const isReserved = item.is_reserved;

              // Converted price in guest currency if price guide is enabled
              const rawPrice = item.price || 0;
              const itemCurrency = item.currency || 'USD';
              const itemRate = (CURRENCY_RATES[itemCurrency] || CURRENCY_RATES.USD).rate;
              const priceInUSD = rawPrice / itemRate;
              const convertedPrice = Math.round(priceInUSD * activeCurrencyConfig.rate);

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-3xl border overflow-hidden shadow-delicate hover:shadow-soft transition-all duration-300 flex flex-col justify-between group ${
                    isReserved ? 'border-cream-300 bg-cream-50/60 opacity-90' : 'border-cream-300'
                  }`}
                >
                  <div>
                    {/* Gift Image (Image-first) */}
                    <div className="h-60 sm:h-64 relative bg-cream-100 overflow-hidden">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                            isReserved ? 'grayscale-[20%]' : 'group-hover:scale-105'
                          }`}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-taupe-400">
                          <Gift className="w-12 h-12 mb-1" />
                          <span className="text-xs font-medium">No photo</span>
                        </div>
                      )}

                      {/* Priority Tag */}
                      <div className="absolute top-3.5 left-3.5">
                        <span
                          className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-delicate ${
                            item.priority === 'Must have'
                              ? 'bg-coral-500 text-white'
                              : item.priority === 'Would love'
                              ? 'bg-peach-100 text-coral-700 border border-peach-200'
                              : 'bg-white/90 backdrop-blur-sm text-taupe-700 border border-cream-300'
                          }`}
                        >
                          {item.priority === 'Must have' && '♡ '}
                          {item.priority}
                        </span>
                      </div>

                      {/* Category Badge */}
                      <div className="absolute bottom-3 left-3">
                        <span className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-sm text-taupe-700 shadow-delicate border border-cream-200">
                          {item.category}
                        </span>
                      </div>

                      {/* Reserved Overlay Badge */}
                      {isReserved && (
                        <div className="absolute inset-0 bg-ink-950/35 backdrop-blur-[1px] flex items-center justify-center p-4">
                          <div className="bg-white/95 px-5 py-3 rounded-2xl shadow-soft-lg border border-cream-300 text-center max-w-[85%]">
                            <span className="text-xs font-bold text-ink-900 flex items-center gap-1.5 justify-center">
                              <CheckCircle2 className="w-4 h-4 text-mint-600 shrink-0" />
                              <span>Already reserved ♡</span>
                            </span>
                            <span className="text-[11px] text-taupe-500 block mt-0.5">
                              Another guest is gifting this item
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Content (Pressure-free: No prices by default) */}
                    <div className="p-5 sm:p-6 space-y-3">
                      <div>
                        {item.brand && (
                          <span className="text-[10px] uppercase font-bold tracking-wider text-coral-500 block truncate">
                            {item.brand}
                          </span>
                        )}
                        <h3 className="font-serif text-lg sm:text-xl font-bold text-ink-950 line-clamp-2 mt-0.5 leading-snug">
                          {item.title}
                        </h3>

                        {/* Subtle price guide indicator ONLY if toggled on */}
                        {showPriceGuide && item.price && (
                          <p className="text-xs font-medium text-taupe-500 mt-1.5 flex items-center gap-1 bg-butter-50 px-2.5 py-1 rounded-lg border border-butter-200 w-fit">
                            <Coins className="w-3.5 h-3.5 text-butter-600" />
                            <span>Estimated: ~{activeCurrencyConfig.symbol}{convertedPrice}</span>
                          </p>
                        )}
                      </div>

                      {/* Description if present */}
                      {item.description && (
                        <p className="text-xs text-taupe-600 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {/* Preferences pills (Color, Size, Scent) */}
                      {(item.color_preference || item.size_preference || item.scent_or_flavor) && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] pt-1">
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
                      )}

                      {/* Personal note from the host */}
                      {item.personal_notes && (
                        <div className="p-3 bg-peach-50/70 rounded-xl border border-peach-200/70 text-xs italic text-taupe-700 leading-relaxed">
                          &ldquo;{item.personal_notes}&rdquo;
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="p-5 pt-2 border-t border-cream-200/80 flex items-center gap-2">
                    {item.product_url && (
                      <a
                        href={item.product_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-2xl border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors shrink-0"
                        title="View item on store website"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}

                    {!isReserved ? (
                      <button
                        onClick={() => setReservingItem(item)}
                        className="flex-1 py-3.5 px-4 rounded-2xl bg-coral-500 hover:bg-coral-600 text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                      >
                        <Heart className="w-4 h-4 fill-white" />
                        <span>I&apos;ll get this gift ♡</span>
                      </button>
                    ) : (
                      <button
                        disabled
                        className="flex-1 py-3.5 px-4 rounded-2xl bg-cream-200 text-taupe-500 text-xs font-semibold cursor-not-allowed border border-cream-300 flex items-center justify-center gap-1.5"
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

        {/* Guest Reservation Management Footer */}
        <div className="p-6 bg-white rounded-3xl border border-cream-300 text-center space-y-2 max-w-xl mx-auto shadow-delicate">
          <p className="text-xs text-taupe-600">
            Already reserved a gift and need to change your mind or update your note?
          </p>
          <a
            href="/reserve/manage"
            className="text-xs font-semibold text-coral-600 hover:text-coral-700 underline"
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
