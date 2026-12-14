'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReserveGiftModal from '@/components/ReserveGiftModal';
import { getEventTheme } from '@/lib/eventThemes';
import {
  FlowerIcon,
  BotanicalSprig,
  FloralCorner,
  FloralDivider,
} from '@/components/FloralDecorations';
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
  Layers,
  Sparkle,
  Camera,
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

// Aspect ratio variations for Pinterest visual rhythm
const ASPECT_STYLES = [
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[1/1]',
  'aspect-[2/3]',
  'aspect-[3/4]',
  'aspect-[4/5]',
];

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
      <div className="min-h-screen bg-floral-ivory flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-floral-berry" />
          <p className="text-xs text-floral-text/70 font-medium font-serif italic">Opening visual registry...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-floral-ivory flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div className="bg-white rounded-3xl p-10 max-w-md border border-floral-rose/30 shadow-delicate space-y-4">
            <div className="w-16 h-16 rounded-full bg-floral-petal text-floral-berry mx-auto flex items-center justify-center">
              <Gift className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-floral-text">Registry Not Available</h2>
            <p className="text-sm text-floral-text/70">{error || 'This link may have expired or is not public.'}</p>
            <a
              href="/"
              className="inline-block px-7 py-3 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs font-semibold shadow-soft"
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
    <div className="min-h-screen bg-floral-ivory flex flex-col overflow-x-hidden">
      <Navbar />

      {/* Hero Celebration Moodboard Banner */}
      <section className="relative bg-gradient-to-b from-floral-petal/30 via-floral-ivory to-floral-ivory border-b border-floral-rose/20 pt-6 pb-8 sm:pt-10 sm:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl sm:rounded-4xl p-5 sm:p-10 border border-floral-rose/30 shadow-soft-xl relative overflow-hidden space-y-6">
            <FloralCorner className="absolute -top-3 -right-3 w-24 h-24 text-floral-dusty/30 pointer-events-none" />

            {/* Top Event Cover Photography */}
            {event.cover_image && (
              <div className="h-56 sm:h-80 -mx-5 -mt-5 sm:-mx-10 sm:-mt-10 relative overflow-hidden bg-floral-petal/20 mb-6 group">
                <img
                  src={event.cover_image}
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${theme.gradientOverlay}`} />

                {/* Floating Badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-semibold tracking-wider uppercase px-4 py-1.5 rounded-full backdrop-blur-md shadow-delicate border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                    <FlowerIcon className="w-3 h-3 inline mr-1 text-current" />
                    {event.event_type} Moodboard
                  </span>

                  <span className="text-xs font-semibold px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-floral-text shadow-delicate flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-floral-dusty" />
                    <span>{countdown}</span>
                  </span>
                </div>

                {/* Event Title and Host Details */}
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="inline-flex items-center gap-2 mb-2 bg-black/45 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-delicate border border-white/20">
                    {event.owner_avatar ? (
                      <img
                        src={event.owner_avatar}
                        alt={ownerName}
                        className="w-5 h-5 rounded-full object-cover border border-white/90"
                      />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center font-serif font-bold text-xs">
                        {ownerName.charAt(0)}
                      </div>
                    )}
                    <span className="text-xs font-medium text-white/95">
                      Curated with love by {ownerName} ♡
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] leading-tight">
                    {event.title}
                  </h1>
                </div>
              </div>
            )}

            {/* Event Meta Details Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-floral-rose/20 text-xs text-floral-text/75">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 font-medium text-floral-text">
                  <Calendar className="w-4 h-4 text-floral-dusty shrink-0" />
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
                  <span className="flex items-center gap-1 text-floral-text/75">
                    <span>•</span>
                    <MapPin className="w-3.5 h-3.5 text-floral-dusty shrink-0" />
                    <span>{event.location}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-floral-sage/60 px-3.5 py-1.5 rounded-full border border-floral-botanical/30 shadow-delicate">
                <BotanicalSprig className="w-3.5 h-3.5 text-floral-botanical" />
                <span>{availableCount} wishes awaiting a gift-giver</span>
              </div>
            </div>

            {/* Host Welcome Note Card */}
            {event.welcome_message ? (
              <div className="bg-gradient-to-r from-floral-petal/40 via-floral-ivory to-floral-lavender/30 p-5 sm:p-7 rounded-2xl border border-floral-rose/30 space-y-2">
                <p className="font-serif italic text-base sm:text-xl text-floral-text leading-relaxed">
                  &ldquo;{event.welcome_message}&rdquo;
                </p>
                <span className="text-xs font-semibold text-floral-dusty block text-right font-sans">
                  — With love, {ownerName} ♡
                </span>
              </div>
            ) : null}

            {/* Comforting Zero-Pressure Welcome Note */}
            <div className="text-center py-5 px-6 bg-gradient-to-r from-floral-petal/30 via-white to-floral-peach/25 rounded-2xl border border-floral-rose/30 shadow-delicate">
              <div className="flex items-center justify-center gap-1.5 text-floral-berry mb-1.5">
                <FlowerIcon className="w-4 h-4 text-floral-berry" />
                <span className="text-xs font-bold uppercase tracking-wider">A Gentle Note For Guests</span>
              </div>
              <p className="text-xs sm:text-sm text-floral-text/80 font-medium leading-relaxed max-w-2xl mx-auto">
                Your presence is the greatest gift. If you&apos;d like to bring something, {ownerName} has shared a few things they love. Choose whatever feels right—there&apos;s absolutely no pressure. ♡
              </p>
            </div>

            {/* View Full Celebration Story & Invitation Banner */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-floral-butter/50 via-white to-floral-petal/40 border border-floral-rose/30 shadow-delicate flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center flex-shrink-0 shadow-delicate">
                  <Sparkles className="w-5 h-5 text-floral-dusty" />
                </div>
                <div className="text-left">
                  <p className="font-serif font-bold text-sm text-floral-text">
                    Celebration Invitation & Story Website 💌
                  </p>
                  <p className="text-xs text-floral-text/80">
                    Read our personal story, view the photo gallery, check the day schedule & RSVP.
                  </p>
                </div>
              </div>

              <a
                href={`/i/${slug}`}
                className="px-5 py-2.5 rounded-full bg-floral-berry hover:bg-floral-dusty text-white font-bold text-xs shadow-delicate transition-all flex items-center gap-1.5 flex-shrink-0"
              >
                <span>View Full Invitation Website →</span>
              </a>
            </div>

            {/* Connected Shared Memories Album for Guests */}
            {data?.memoryAlbum && (
              <div className="p-4 sm:p-5 rounded-2xl bg-floral-petal/40 border border-floral-rose/30 shadow-delicate flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-floral-petal text-floral-berry flex items-center justify-center flex-shrink-0 shadow-delicate">
                    <Camera className="w-5 h-5 text-floral-dusty" />
                  </div>
                  <div className="text-left">
                    <p className="font-serif font-bold text-sm text-floral-text">
                      Celebration Photo & Video Album 📸
                    </p>
                    <p className="text-xs text-floral-text/80">
                      Taking pictures today? Add them to {ownerName}&apos;s shared album so everyone can cherish the memories!
                    </p>
                  </div>
                </div>

                <a
                  href={`/memories/share/${data.memoryAlbum.share_token}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-full bg-floral-berry hover:bg-floral-dusty text-white font-bold text-xs shadow-delicate transition-all flex items-center gap-1.5 flex-shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>View & Add Photos →</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Browse Wishlist Section — Pinterest Masonry Feed */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Visual Discovery Toolbar */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 border border-floral-rose/30 shadow-delicate space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-2 lg:col-span-5 relative">
              <Search className="w-4 h-4 text-floral-text/45 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search collection by gift name, brand, notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3.5 py-3 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-xs sm:text-sm focus:border-floral-rose focus:bg-white outline-none transition-all text-floral-text"
              />
            </div>

            {/* Optional Budget Selector */}
            <div className="md:col-span-1 lg:col-span-4 min-w-0">
              <select
                value={selectedBudgetRange}
                onChange={(e) => setSelectedBudgetRange(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-xs sm:text-sm focus:border-floral-rose focus:bg-white outline-none text-floral-text cursor-pointer truncate"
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
            <div className="md:col-span-1 lg:col-span-3 flex items-center gap-2 min-w-0">
              <select
                value={guestCurrency}
                onChange={(e) => setGuestCurrency(e.target.value)}
                className="flex-1 px-3 py-3 rounded-2xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose focus:bg-white outline-none text-floral-text cursor-pointer truncate min-w-0"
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
                    ? 'bg-floral-butter border-amber-300 text-amber-800 shadow-delicate'
                    : 'bg-floral-petal/40 border-floral-rose/30 text-floral-text/70 hover:bg-floral-petal'
                }`}
                title={showPriceGuide ? 'Hide price guide' : 'Show price guide'}
              >
                {showPriceGuide ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Pinterest-style Category Pills & Availability Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-floral-rose/20">
            <div className="flex flex-wrap items-center gap-2">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs px-4 py-2 rounded-full transition-all font-medium ${
                    selectedCategory === cat
                      ? 'bg-gradient-to-r from-floral-berry to-floral-dusty text-white shadow-soft ring-2 ring-floral-rose/50'
                      : 'bg-floral-petal/40 hover:bg-floral-petal text-floral-text border border-floral-rose/30'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-floral-text/80 select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded text-floral-berry focus:ring-floral-rose"
              />
              <span>Available wishes only</span>
            </label>
          </div>
        </div>

        {/* Botanical Divider */}
        <FloralDivider text="Every celebration deserves a little magic." />

        {/* Pinterest-Inspired Masonry Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-floral-rose/30 text-center space-y-3 max-w-md mx-auto my-6 shadow-delicate">
            <FlowerIcon className="w-12 h-12 text-floral-dusty/60 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-floral-text">No matching wishes found</h3>
            <p className="text-xs text-floral-text/70">
              Try exploring different categories or resetting your search filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedBudgetRange('all');
                setOnlyAvailable(false);
              }}
              className="text-xs font-semibold text-floral-berry hover:text-floral-dusty underline"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="columns-2 sm:columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {filteredItems.map((item: any, index: number) => {
              const isReserved = item.is_reserved;
              const aspectClass = ASPECT_STYLES[index % ASPECT_STYLES.length];

              // Converted price in guest currency if price guide is enabled
              const rawPrice = item.price || 0;
              const itemCurrency = item.currency || 'USD';
              const itemRate = (CURRENCY_RATES[itemCurrency] || CURRENCY_RATES.USD).rate;
              const priceInUSD = rawPrice / itemRate;
              const convertedPrice = Math.round(priceInUSD * activeCurrencyConfig.rate);

              return (
                <div
                  key={item.id}
                  className="break-inside-avoid group relative bg-white rounded-3xl overflow-hidden border border-floral-rose/25 shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col"
                >
                  {/* Photo Pin Container with Floating Hover Overlay */}
                  <div className={`relative w-full ${aspectClass} overflow-hidden bg-floral-petal/15 cursor-pointer`}>
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                          isReserved ? 'grayscale-[25%] opacity-85' : ''
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-floral-dusty/70 p-6 text-center">
                        <FlowerIcon className="w-12 h-12 mb-2 text-floral-dusty/50" />
                        <span className="text-xs font-medium font-serif text-floral-text">{item.title}</span>
                      </div>
                    )}

                    {/* Gradient Overlay on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                    {/* Top Floating Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                      <span
                        className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-delicate backdrop-blur-md ${
                          item.priority === 'Must have'
                            ? 'bg-floral-berry text-white'
                            : item.priority === 'Would love'
                            ? 'bg-floral-petal/95 text-floral-berry border border-floral-rose/50'
                            : 'bg-white/90 text-floral-text/80 border border-floral-rose/25'
                        }`}
                      >
                        {item.priority === 'Must have' && '✿ '}
                        {item.priority}
                      </span>

                      {/* External Store Link Button (Pill) */}
                      {item.product_url && (
                        <a
                          href={item.product_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-2 rounded-full bg-white/90 backdrop-blur-md text-floral-text hover:bg-white hover:text-floral-berry transition-all shadow-delicate opacity-90 group-hover:opacity-100"
                          title="Open store website"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {/* Floating Desktop Reserve Button on Hover */}
                    {!isReserved && (
                      <div className="absolute bottom-3 inset-x-3 hidden sm:flex justify-center z-10 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                        <button
                          onClick={() => setReservingItem(item)}
                          className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                        >
                          <Heart className="w-3.5 h-3.5 fill-white" />
                          <span>I&apos;ll get this gift ♡</span>
                        </button>
                      </div>
                    )}

                    {/* Reserved Overlay Badge */}
                    {isReserved && (
                      <div className="absolute inset-0 bg-floral-berry/40 backdrop-blur-[1px] flex items-center justify-center p-4 z-20">
                        <div className="bg-white/95 px-4 py-2.5 rounded-2xl shadow-soft border border-floral-rose/30 text-center max-w-[90%]">
                          <span className="text-xs font-bold text-floral-text flex items-center gap-1.5 justify-center">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Reserved ♡</span>
                          </span>
                          <span className="text-[10px] text-floral-text/70 block mt-0.5">
                            Another guest is taking care of this
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pin Description / Typography Strip */}
                  <div className="p-4 sm:p-4.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        {item.brand && (
                          <span className="text-[10px] uppercase font-bold tracking-wider text-floral-dusty truncate">
                            {item.brand}
                          </span>
                        )}
                        <span className="text-[10px] font-medium text-floral-text/75 px-2 py-0.5 rounded-md bg-floral-petal/40 border border-floral-rose/25">
                          {item.category}
                        </span>
                      </div>

                      <h3 className="font-serif text-base sm:text-lg font-bold text-floral-text line-clamp-2 leading-snug">
                        {item.title}
                      </h3>

                      {/* Optional Price Guide (discreet) */}
                      {showPriceGuide && item.price && (
                        <p className="text-[11px] font-medium text-amber-800 flex items-center gap-1 bg-floral-butter/70 px-2 py-0.5 rounded-md border border-amber-200 w-fit">
                          <Coins className="w-3 h-3 text-amber-600" />
                          <span>Estimated guide: ~{activeCurrencyConfig.symbol}{convertedPrice}</span>
                        </p>
                      )}

                      {item.description && (
                        <p className="text-xs text-floral-text/75 line-clamp-2 leading-relaxed pt-0.5">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Specific preferences pill list */}
                    {(item.color_preference || item.size_preference || item.scent_or_flavor) && (
                      <div className="flex flex-wrap gap-1 text-[10px] pt-1">
                        {item.color_preference && (
                          <span className="px-2 py-0.5 bg-floral-petal/30 border border-floral-rose/20 rounded-md text-floral-text/80">
                            Color: {item.color_preference}
                          </span>
                        )}
                        {item.size_preference && (
                          <span className="px-2 py-0.5 bg-floral-petal/30 border border-floral-rose/20 rounded-md text-floral-text/80">
                            Size: {item.size_preference}
                          </span>
                        )}
                        {item.scent_or_flavor && (
                          <span className="px-2 py-0.5 bg-floral-petal/30 border border-floral-rose/20 rounded-md text-floral-text/80">
                            Scent: {item.scent_or_flavor}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Personal Note */}
                    {item.personal_notes && (
                      <div className="p-2.5 bg-floral-petal/30 rounded-xl border border-floral-rose/30 text-[11px] italic text-floral-text/85 leading-relaxed font-serif">
                        &ldquo;{item.personal_notes}&rdquo;
                      </div>
                    )}

                    {/* Mobile-Friendly Action Button */}
                    <div className="pt-2 sm:hidden border-t border-floral-rose/20">
                      {!isReserved ? (
                        <button
                          onClick={() => setReservingItem(item)}
                          className="w-full py-2.5 px-2 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-[11px] font-semibold shadow-soft flex items-center justify-center gap-1 active:scale-95 transition-all"
                        >
                          <Heart className="w-3 h-3 fill-white" />
                          <span>I&apos;ll get this gift ♡</span>
                        </button>
                      ) : (
                        <div className="w-full py-2 text-center text-[10px] font-semibold text-floral-text/60 bg-floral-petal/30 rounded-full">
                          Reserved ♡
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Guest Reservation Management Footer */}
        <div className="p-6 bg-white rounded-3xl border border-floral-rose/30 text-center space-y-2 max-w-xl mx-auto shadow-delicate">
          <p className="text-xs text-floral-text/75">
            Already reserved a gift and need to change your mind or update your note?
          </p>
          <a
            href="/reserve/manage"
            className="text-xs font-semibold text-floral-berry hover:text-floral-dusty underline"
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
