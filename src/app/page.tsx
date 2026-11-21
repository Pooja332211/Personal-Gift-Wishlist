'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Heart,
  Gift,
  Share2,
  Lock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Smartphone,
  ShieldCheck,
  ShoppingBag,
  Compass,
  Star,
  ExternalLink,
  Layers,
  Bookmark,
  Eye,
} from 'lucide-react';

interface InspirationPin {
  id: string;
  title: string;
  brand: string;
  category: string;
  price: number;
  currency: string;
  aspect: string;
  imageUrl: string;
  note: string;
  priority: 'Must have' | 'Would love' | 'Just an idea';
  isReserved?: boolean;
}

const INSPIRATION_PINS: InspirationPin[] = [
  {
    id: 'pin_1',
    title: 'Artisanal Stoneware Teapot & Cups',
    brand: 'Ceramic Studio',
    category: 'Home & Living',
    price: 85,
    currency: '$',
    aspect: 'aspect-[3/4]',
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    note: 'Speckled oatmeal glaze • Perfect for slow morning teas',
    priority: 'Must have',
  },
  {
    id: 'pin_2',
    title: '14k Solid Gold Everyday Huggie Hoops',
    brand: 'Fine Jewellery',
    category: 'Jewellery',
    price: 175,
    currency: '$',
    aspect: 'aspect-[1/1]',
    imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
    note: '16mm minimal hoops • Everyday comfort',
    priority: 'Would love',
    isReserved: true,
  },
  {
    id: 'pin_3',
    title: 'Botanical Amber & Vanilla Soy Candle',
    brand: 'Apothecary Home',
    category: 'Scents & Beauty',
    price: 48,
    currency: '$',
    aspect: 'aspect-[4/5]',
    imageUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    note: 'Warm Madagascar vanilla & amber • 60hr burn time',
    priority: 'Would love',
  },
  {
    id: 'pin_4',
    title: 'Woven Waffle Belgian Linen Throw',
    brand: 'Textile Atelier',
    category: 'Home & Living',
    price: 130,
    currency: '$',
    aspect: 'aspect-[2/3]',
    imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80',
    note: 'Natural oat tone • Soft pre-washed flax',
    priority: 'Just an idea',
  },
  {
    id: 'pin_5',
    title: 'Weekend Culinary & Wine Tasting Escape',
    brand: 'Sanctuary Experiences',
    category: 'Experiences',
    price: 195,
    currency: '$',
    aspect: 'aspect-[4/5]',
    imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80',
    note: 'Memories & shared moments are the best gifts ♡',
    priority: 'Must have',
  },
  {
    id: 'pin_6',
    title: 'Structured Grain Leather Crossbody',
    brand: 'Maison Leathercraft',
    category: 'Jewellery',
    price: 240,
    currency: '$',
    aspect: 'aspect-[1/1]',
    imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    note: 'Warm camel shade • Brass hardware',
    priority: 'Would love',
  },
  {
    id: 'pin_7',
    title: 'Architectural Sanctuaries Coffee Table Book',
    brand: 'Chronicle Editions',
    category: 'Books & Leisure',
    price: 45,
    currency: '$',
    aspect: 'aspect-[3/4]',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    note: 'Coastal living & modernist retreats photography',
    priority: 'Just an idea',
  },
  {
    id: 'pin_8',
    title: 'Handblown Fluted Glass Carafe & Tumbler',
    brand: 'Nordic Glassworks',
    category: 'Home & Living',
    price: 68,
    currency: '$',
    aspect: 'aspect-[4/5]',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    note: 'Smoky amber glass • bedside hydration carafe',
    priority: 'Would love',
  },
  {
    id: 'pin_9',
    title: 'Santal & Cardamom Botanical Eau de Parfum',
    brand: 'Maison Botanique',
    category: 'Scents & Beauty',
    price: 115,
    currency: '$',
    aspect: 'aspect-[3/4]',
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
    note: 'Warm woody spices • 50ml glass flacon',
    priority: 'Must have',
  },
  {
    id: 'pin_10',
    title: 'Cozy Mountain Stargazing Cabin Getaway',
    brand: 'Wanderlust Stays',
    category: 'Experiences',
    price: 220,
    currency: '$',
    aspect: 'aspect-[2/3]',
    imageUrl: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
    note: 'Two nights under the pines with wood-fired hot tub',
    priority: 'Must have',
    isReserved: true,
  },
];

const DISCOVERY_CATEGORIES = [
  'All Collections',
  'Home & Living',
  'Jewellery',
  'Scents & Beauty',
  'Experiences',
  'Books & Leisure',
];

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState('All Collections');
  const [heartedPins, setHeartedPins] = useState<Record<string, boolean>>({});

  const toggleHeart = (pinId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartedPins((prev) => ({
      ...prev,
      [pinId]: !prev[pinId],
    }));
  };

  const filteredPins = selectedCategory === 'All Collections'
    ? INSPIRATION_PINS
    : INSPIRATION_PINS.filter((p) => p.category === selectedCategory);

  return (
    <div className="flex flex-col min-h-screen bg-cream-100/50">
      <Navbar />

      {/* Hero Section with Pinterest Staggered Moodboard */}
      <section className="relative overflow-hidden pt-10 pb-20 md:pt-16 md:pb-28">
        {/* Soft atmospheric ambient glow */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-peach-100/50 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-[500px] h-[500px] bg-lavender-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[550px] h-[400px] bg-mint-50/70 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Headline Column */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-coral-600 text-xs font-semibold tracking-wide shadow-delicate">
                <Sparkles className="w-3.5 h-3.5 text-coral-500" />
                <span>Pinterest-Inspired Personal Registries</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink-950 leading-[1.12]">
                Curate wishes like a{' '}
                <span className="italic font-normal text-coral-500">living moodboard</span>.
              </h1>

              <p className="text-lg sm:text-xl text-taupe-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                Collect what you love with prominent photography, share one elegant link with family & friends, and enjoy zero duplicate gifts.
              </p>

              {/* Value Pills */}
              <div className="pt-1 pb-1">
                <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm font-semibold text-taupe-700 bg-white/90 backdrop-blur-sm border border-cream-300 px-4 py-2.5 rounded-2xl shadow-delicate">
                  <span className="text-coral-500 font-bold">•</span>
                  <span>Visual Masonry</span>
                  <span className="text-mint-600 font-bold">•</span>
                  <span>Zero Guesswork</span>
                  <span className="text-lavender-600 font-bold">•</span>
                  <span>Preserved Surprises</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <a
                  href="/signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-coral-500 hover:bg-coral-600 text-white font-medium text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Start your registry</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="#inspiration-feed"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 font-medium text-base shadow-delicate transition-all"
                >
                  <span>Browse gift ideas</span>
                </a>
              </div>

              {/* Trust assurance */}
              <div className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-taupe-500 border-t border-cream-200/90">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-mint-600" />
                  <span>Atomic duplicate protection</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-coral-500" />
                  <span>Guest-friendly on mobile & WhatsApp</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-lavender-600" />
                  <span>Surprise-preserving anonymity</span>
                </div>
              </div>
            </div>

            {/* Right Pinterest-Style Waterfall Collage */}
            <div className="lg:col-span-6 relative">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4 max-w-lg mx-auto lg:max-w-none">
                
                {/* Column 1 - Staggered */}
                <div className="space-y-4">
                  {/* Pin 1 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-cream-300/80 shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[3/4] relative overflow-hidden bg-cream-200">
                      <img
                        src="https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80"
                        alt="Artisanal Stoneware Teapot"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 right-2.5">
                        <span className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-coral-500 shadow-delicate flex items-center justify-center">
                          <Heart className="w-4 h-4 fill-coral-500" />
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-ink-900 shadow-delicate">
                          $85
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-ink-900 truncate">
                        Artisanal Teapot & Cups
                      </h4>
                      <p className="text-[11px] text-taupe-500 mt-0.5 truncate">Ceramic Studio • Must have</p>
                    </div>
                  </div>

                  {/* Pin 2 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-cream-300/80 shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[4/5] relative overflow-hidden bg-cream-200">
                      <img
                        src="https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=600&q=80"
                        alt="Belgian Linen Throw"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-ink-900 shadow-delicate">
                          $130
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-ink-900 truncate">
                        Belgian Waffle Linen Throw
                      </h4>
                      <p className="text-[11px] text-taupe-500 mt-0.5 truncate">Textile Atelier • Home</p>
                    </div>
                  </div>
                </div>

                {/* Column 2 - Shifted slightly down */}
                <div className="space-y-4 pt-6 sm:pt-10">
                  {/* Pin 3 - Reserved state example */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-cream-300/80 shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[1/1] relative overflow-hidden bg-cream-200">
                      <img
                        src="https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80"
                        alt="Gold Huggies"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 left-2.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-mint-500 text-white shadow-delicate flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Reserved</span>
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 right-2.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/95 text-ink-900 shadow-delicate">
                          $175
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-ink-900 truncate">
                        14k Solid Gold Huggies
                      </h4>
                      <p className="text-[11px] text-taupe-500 mt-0.5 truncate">Fine Jewellery • Would love</p>
                    </div>
                  </div>

                  {/* Pin 4 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-cream-300/80 shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[3/4] relative overflow-hidden bg-cream-200">
                      <img
                        src="https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80"
                        alt="Amber Candle"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-ink-900 shadow-delicate">
                          $48
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-ink-900 truncate">
                        Amber & Vanilla Candle
                      </h4>
                      <p className="text-[11px] text-taupe-500 mt-0.5 truncate">Apothecary Home • Scented</p>
                    </div>
                  </div>
                </div>

                {/* Column 3 - Desktop only or third column */}
                <div className="hidden sm:block space-y-4 pt-2">
                  {/* Pin 5 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-cream-300/80 shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[4/5] relative overflow-hidden bg-cream-200">
                      <img
                        src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80"
                        alt="Cooking Experience"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 right-2.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-coral-500 text-white shadow-delicate">
                          Experience
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-ink-900 shadow-delicate">
                          $195
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-ink-900 truncate">
                        Cooking & Wine Tasting
                      </h4>
                      <p className="text-[11px] text-taupe-500 mt-0.5 truncate">Sanctuary • Memories</p>
                    </div>
                  </div>

                  {/* Pin 6 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-cream-300/80 shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[1/1] relative overflow-hidden bg-cream-200">
                      <img
                        src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80"
                        alt="Coffee Table Art Book"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-ink-900 shadow-delicate">
                          $45
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-ink-900 truncate">
                        Architectural Retreats
                      </h4>
                      <p className="text-[11px] text-taupe-500 mt-0.5 truncate">Chronicle Editions • Hardcover</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Visual Discovery Feed Section (Pinterest-Inspired) */}
      <section id="inspiration-feed" className="py-20 bg-cream-200/40 border-t border-cream-300/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Gift Discovery & Moodboards</span>
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
                Explore Curated Gift Ideas
              </h2>
              <p className="text-sm text-taupe-600">
                Browse hand-picked celebration inspiration with organic proportions, honest prices, and notes. Add any item directly to your own personal registry.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {DISCOVERY_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-ink-900 text-white shadow-delicate ring-2 ring-coral-300'
                        : 'bg-white hover:bg-cream-100 text-taupe-700 border border-cream-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pinterest Masonry Grid */}
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {filteredPins.map((pin) => {
              const isHearted = !!heartedPins[pin.id];
              return (
                <div
                  key={pin.id}
                  className="break-inside-avoid bg-white rounded-3xl overflow-hidden border border-cream-300 shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col group relative"
                >
                  {/* Image container with natural aspect ratio */}
                  <div className={`${pin.aspect} relative overflow-hidden bg-cream-200`}>
                    <img
                      src={pin.imageUrl}
                      alt={pin.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Floating Heart Button */}
                    <button
                      onClick={(e) => toggleHeart(pin.id, e)}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-delicate transition-transform active:scale-90 ${
                        isHearted
                          ? 'bg-coral-500 text-white animate-heart-pop'
                          : 'bg-white/90 backdrop-blur-md text-taupe-500 hover:text-coral-500 hover:bg-white'
                      }`}
                      title={isHearted ? 'Saved to inspiration' : 'Save idea'}
                    >
                      <Heart className={`w-4 h-4 ${isHearted ? 'fill-current' : ''}`} />
                    </button>

                    {/* Priority badge or reserved badge */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {pin.isReserved ? (
                        <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-mint-500 text-white shadow-delicate flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Reserved ♡</span>
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-md shadow-delicate border ${
                            pin.priority === 'Must have'
                              ? 'bg-peach-100/90 text-coral-600 border-peach-200'
                              : pin.priority === 'Would love'
                              ? 'bg-lavender-100/90 text-lavender-700 border-lavender-200'
                              : 'bg-cream-100/90 text-taupe-600 border-cream-200'
                          }`}
                        >
                          {pin.priority}
                        </span>
                      )}
                    </div>

                    {/* Hover Floating Action */}
                    <div className="absolute bottom-3 left-3 right-3 hidden group-hover:flex items-center justify-between gap-2 transition-all">
                      <a
                        href="/signup"
                        className="flex-1 py-2 px-3 rounded-full bg-white/95 hover:bg-white text-ink-950 text-xs font-semibold text-center shadow-soft backdrop-blur-sm transition-all"
                      >
                        Pin to My Wishlist ♡
                      </a>
                    </div>
                  </div>

                  {/* Pin Details */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-taupe-500 font-medium">
                        <span>{pin.brand}</span>
                        <span className="font-serif font-bold text-sm text-ink-950">
                          {pin.currency}{pin.price}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-sm text-ink-900 group-hover:text-coral-600 transition-colors line-clamp-1">
                        {pin.title}
                      </h3>
                      <p className="text-xs text-taupe-600 line-clamp-2 leading-relaxed">
                        {pin.note}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-cream-200 flex items-center justify-between text-[11px]">
                      <span className="text-taupe-500">{pin.category}</span>
                      <a
                        href="/signup"
                        className="text-coral-600 font-semibold hover:underline flex items-center gap-0.5"
                      >
                        <span>Add Wish</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-4">
            <a
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-ink-900 hover:bg-ink-950 text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all"
            >
              <span>Create Your Own Personal Wishlist Board</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
              Effortless & Delightful
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
              How Giftwish Works
            </h2>
            <p className="text-base text-taupe-600">
              Four thoughtful steps to curate gifts you genuinely love, while making gifting stress-free for your guests.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-peach-50 border border-peach-200 text-coral-500 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-coral-500 group-hover:text-white transition-colors">
                1
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Create an Event</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Birthdays, weddings, housewarmings, anniversaries, baby showers, or your personal bucket list.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-mint-50 border border-mint-200 text-mint-600 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-mint-600 group-hover:text-white transition-colors">
                2
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Pin Gifts You Love</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Add photos, links, sizes, colors, and notes. Or autofill product details instantly by pasting any link.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                3
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Share One Link</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Share via WhatsApp, iMessage, or QR code. Guests browse your moodboard instantly without signing in.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-delicate relative group hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-lavender-50 border border-lavender-200 text-lavender-600 flex items-center justify-center font-serif text-xl font-bold mb-5 group-hover:bg-lavender-600 group-hover:text-white transition-colors">
                4
              </div>
              <h3 className="font-serif text-lg font-bold text-ink-900 mb-2">Guests Reserve</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Guests reserve with one click. Duplicates are immediately blocked, keeping surprises intact for you!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Collections Showcase */}
      <section className="py-20 bg-cream-100 border-t border-cream-300/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
              Celebration Moodboards
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
              One Registry for Every Life Milestone
            </h2>
            <p className="text-base text-taupe-600">
              Each event gets its own distinctive aesthetic theme, customizable cover, countdown timer, and shareable QR code.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Collection 1: Birthday */}
            <div className="bg-white rounded-3xl overflow-hidden border border-cream-300 shadow-delicate hover:shadow-soft-lg transition-all group">
              <div className="h-44 relative bg-cream-200 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80"
                  alt="Birthday Celebration"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-butter-100 text-butter-700 border border-butter-200">
                    Birthday
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="font-serif font-bold text-lg">Maya&apos;s 28th Celebration ♡</h4>
                  <p className="text-xs text-white/80">Autumn afternoon gathering</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-taupe-600 leading-relaxed">
                  Curated with stoneware ceramics, linen blankets, warm vanilla candles, and gold jewelry.
                </p>
                <div className="flex items-center justify-between text-xs text-taupe-500 pt-2 border-t border-cream-200">
                  <span>8 wishes pinned</span>
                  <span className="text-coral-500 font-semibold">Live Registry</span>
                </div>
              </div>
            </div>

            {/* Collection 2: Wedding */}
            <div className="bg-white rounded-3xl overflow-hidden border border-cream-300 shadow-delicate hover:shadow-soft-lg transition-all group">
              <div className="h-44 relative bg-cream-200 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80"
                  alt="Wedding Registry"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-cream-100 text-taupe-700 border border-cream-300">
                    Wedding
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="font-serif font-bold text-lg">Our Wedding Registry ♡</h4>
                  <p className="text-xs text-white/80">Mediterranean garden vows</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-taupe-600 leading-relaxed">
                  Home kitchen heirlooms, espresso machines, honeymoon wine vouchers, and fine dining experiences.
                </p>
                <div className="flex items-center justify-between text-xs text-taupe-500 pt-2 border-t border-cream-200">
                  <span>14 wishes pinned</span>
                  <span className="text-coral-500 font-semibold">Live Registry</span>
                </div>
              </div>
            </div>

            {/* Collection 3: Bucket List Dream Board */}
            <div className="bg-white rounded-3xl overflow-hidden border border-cream-300 shadow-delicate hover:shadow-soft-lg transition-all group">
              <div className="h-44 relative bg-cream-200 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"
                  alt="Personal Bucket List"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-sky-100 text-sky-700 border border-sky-200">
                    Vision Board
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="font-serif font-bold text-lg">Life Dreams & Bucket List</h4>
                  <p className="text-xs text-white/80">Private personal sanctuary</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-taupe-600 leading-relaxed">
                  Things to experience, travel goals, lifetime wishes, and future passions outside specific celebrations.
                </p>
                <div className="flex items-center justify-between text-xs text-taupe-500 pt-2 border-t border-cream-200">
                  <span>Private sanctuary</span>
                  <span className="text-sky-600 font-semibold">Vision Board</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-cream-200/30 border-t border-cream-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
              Thoughtfully Engineered
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950">
              Why Gifting on Giftwish Feels Magic
            </h2>
            <p className="text-base text-taupe-600">
              Crafted with warm aesthetics and robust engineering to eliminate gifting anxiety for both you and your guests.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-peach-50 border border-peach-200 text-coral-500 flex items-center justify-center">
                <Gift className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Pinterest-Style Moodboards</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Include photos, exact brands, colors, sizes, scents, models, and personal notes so there is never any guesswork.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-lavender-50 border border-lavender-200 text-lavender-600 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Multiple Celebrations</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Manage separate registries for your Birthday, Engagement, Wedding, Housewarming, and festive gatherings in one place.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-mint-50 border border-mint-200 text-mint-600 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Zero Duplicates Guarantee</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Powered by atomic database transactions. Once a guest reserves a gift, it immediately locks out for everyone else.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Surprise-Preserving Privacy</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                You will see that an item is reserved, but guest identities and surprise messages remain strictly hidden from you until the event.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-butter-50 border border-butter-200 text-butter-700 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Multi-Currency Guest Browsing</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                Guests can browse all gifts freely or filter by comfortable budget ranges in USD, EUR, GBP, INR, CAD, and more.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-cream-300 shadow-delicate space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-coral-50 border border-coral-200 text-coral-600 flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-ink-900">Personal Bucket List</h3>
              <p className="text-sm text-taupe-600 leading-relaxed">
                A private vision board for your personal travel dreams, life experiences, things to buy, and goals outside of specific celebrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-20 bg-cream-200/60 border-t border-cream-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-peach-100 border border-peach-200 text-coral-500 mx-auto flex items-center justify-center shadow-delicate">
            <Heart className="w-8 h-8 fill-coral-500/20 text-coral-500" />
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ink-950">
            Ready to receive gifts you&apos;ll truly cherish?
          </h2>
          <p className="text-base sm:text-lg text-taupe-600 max-w-xl mx-auto">
            Join Giftwish today. It takes less than two minutes to set up your account and start pinning your dream registry.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-coral-500 hover:bg-coral-600 text-white font-medium text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Get started for free</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white hover:bg-cream-100 text-ink-900 border border-cream-300 font-medium text-base shadow-delicate transition-all"
            >
              <span>Log in to existing registry</span>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
