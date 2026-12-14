'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  FlowerIcon,
  BotanicalSprig,
  FloralCorner,
  FloralDivider,
  PetalBackgroundAccent,
} from '@/components/FloralDecorations';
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
    title: 'Artisanal Stoneware Teapot & Petals',
    brand: 'Ceramic Studio',
    category: 'Home & Living',
    price: 85,
    currency: '$',
    aspect: 'aspect-[3/4]',
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    note: 'Speckled oatmeal glaze • Perfect for slow morning herbal infusions',
    priority: 'Must have',
  },
  {
    id: 'pin_2',
    title: 'English Garden Rose & Eucalyptus Bouquet',
    brand: 'Botanique Floral Atelier',
    category: 'Floral & Living',
    price: 95,
    currency: '$',
    aspect: 'aspect-[4/5]',
    imageUrl: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
    note: 'Fresh heirloom garden roses • Wrapped in kraft paper & linen ribbon',
    priority: 'Must have',
  },
  {
    id: 'pin_3',
    title: '14k Solid Gold Everyday Huggie Hoops',
    brand: 'Fine Jewellery',
    category: 'Jewellery',
    price: 175,
    currency: '$',
    aspect: 'aspect-[1/1]',
    imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
    note: '16mm minimal hoops • Everyday botanical comfort',
    priority: 'Would love',
    isReserved: true,
  },
  {
    id: 'pin_4',
    title: 'Botanical Amber & French Lavender Candle',
    brand: 'Apothecary Home',
    category: 'Scents & Beauty',
    price: 48,
    currency: '$',
    aspect: 'aspect-[4/5]',
    imageUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    note: 'Warm French lavender & amber • 60hr clean soy burn',
    priority: 'Would love',
  },
  {
    id: 'pin_5',
    title: 'Belgian Linen Waffle Throw in Soft Rose',
    brand: 'Textile Atelier',
    category: 'Home & Living',
    price: 130,
    currency: '$',
    aspect: 'aspect-[2/3]',
    imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    note: 'Natural blush tone • Soft pre-washed flax',
    priority: 'Just an idea',
  },
  {
    id: 'pin_6',
    title: 'Botanical Vineyard Tasting & Floral Lunch',
    brand: 'Sanctuary Experiences',
    category: 'Experiences',
    price: 195,
    currency: '$',
    aspect: 'aspect-[4/5]',
    imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80',
    note: 'Memories & shared moments are the sweetest blooms ♡',
    priority: 'Must have',
  },
  {
    id: 'pin_7',
    title: 'Fluted Amber Glass Bud Vase',
    brand: 'Studio Botanica',
    category: 'Home & Living',
    price: 52,
    currency: '$',
    aspect: 'aspect-[1/1]',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    note: 'Hand-blown ribbed glass for single garden stems',
    priority: 'Would love',
  },
  {
    id: 'pin_8',
    title: 'Botanical Flora & Fauna Hardcover Edition',
    brand: 'Chronicle Editions',
    category: 'Books & Leisure',
    price: 45,
    currency: '$',
    aspect: 'aspect-[3/4]',
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    note: 'Fine art plates of rare botanicals & garden flora',
    priority: 'Just an idea',
  },
  {
    id: 'pin_9',
    title: 'Rose Damascena & Peony Eau de Parfum',
    brand: 'Maison Botanique',
    category: 'Scents & Beauty',
    price: 120,
    currency: '$',
    aspect: 'aspect-[3/4]',
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
    note: 'Dewy morning petals & cedarwood • 50ml flacon',
    priority: 'Must have',
  },
  {
    id: 'pin_10',
    title: 'Wildflower Meadow Stargazing Glamping',
    brand: 'Wanderlust Stays',
    category: 'Experiences',
    price: 240,
    currency: '$',
    aspect: 'aspect-[2/3]',
    imageUrl: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
    note: 'Two nights in a canvas safari tent surrounded by lavender',
    priority: 'Must have',
    isReserved: true,
  },
];

const DISCOVERY_CATEGORIES = [
  'All Collections',
  'Floral & Living',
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
    <div className="flex flex-col min-h-screen bg-floral-ivory">
      <Navbar />

      {/* Hero Section with Botanical Moodboard */}
      <section className="relative overflow-hidden pt-10 pb-20 md:pt-16 md:pb-28">
        {/* Soft atmospheric ambient glow */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-floral-petal/60 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-[500px] h-[500px] bg-floral-lavender/50 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[550px] h-[400px] bg-floral-sage/40 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Delicate botanical corner flourishes */}
        <FloralCorner className="absolute top-6 left-6 w-20 h-20 text-floral-dusty/35 pointer-events-none hidden md:block" />
        <FloralCorner className="absolute bottom-8 right-6 w-20 h-20 text-floral-dusty/35 rotate-180 pointer-events-none hidden md:block" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Headline Column */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-floral-petal/80 border border-floral-rose/40 text-floral-berry text-xs font-semibold tracking-wide shadow-delicate">
                <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
                <span>Dreamy Botanical Registries & Wishlists</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-floral-text leading-[1.12]">
                Let your wishes{' '}
                <span className="italic font-normal text-floral-dusty">bloom</span>.
              </h1>

              <p className="text-lg sm:text-xl text-floral-text/80 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                Gather the things you love, celebrate the moments that matter, and share your wishes with the people who make life beautiful.
              </p>

              {/* Value Pills */}
              <div className="pt-1 pb-1">
                <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm font-semibold text-floral-text/80 bg-white/95 backdrop-blur-sm border border-floral-petal px-4 py-2.5 rounded-2xl shadow-delicate">
                  <span className="text-floral-dusty font-bold">✿</span>
                  <span>Botanical Moodboards</span>
                  <span className="text-floral-botanical font-bold">✿</span>
                  <span>Zero Guesswork</span>
                  <span className="text-floral-rose font-bold">✿</span>
                  <span>Preserved Surprises</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <a
                  href="/signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry hover:from-floral-dusty hover:to-floral-berry text-white font-semibold text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 group"
                >
                  <FlowerIcon className="w-4 h-4 text-floral-petal group-hover:rotate-12 transition-transform" />
                  <span>Create your wishlist</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </a>

                <a
                  href="#inspiration-feed"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text border border-floral-rose/40 font-semibold text-base shadow-delicate hover:shadow-soft transition-all"
                >
                  <Sparkles className="w-4 h-4 text-floral-dusty" />
                  <span>Explore Giftwish</span>
                </a>
              </div>

              {/* Trust assurance */}
              <div className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-floral-text/70 border-t border-floral-petal">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-floral-botanical" />
                  <span>Atomic duplicate protection</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-floral-dusty" />
                  <span>Guest-friendly on mobile & WhatsApp</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-floral-lilac" />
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
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[3/4] relative overflow-hidden bg-floral-petal/30">
                      <img
                        src="https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80"
                        alt="Artisanal Stoneware Teapot & Petals"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 right-2.5">
                        <span className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-floral-berry shadow-delicate flex items-center justify-center">
                          <Heart className="w-4 h-4 fill-floral-berry/20 text-floral-berry" />
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-floral-text shadow-delicate">
                          $85
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-floral-text truncate">
                        Artisanal Teapot & Petals
                      </h4>
                      <p className="text-[11px] text-floral-text/70 mt-0.5 truncate">Ceramic Studio • Must have</p>
                    </div>
                  </div>

                  {/* Pin 2 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[4/5] relative overflow-hidden bg-floral-petal/30">
                      <img
                        src="https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=600&q=80"
                        alt="English Garden Roses"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 right-2.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-floral-petal text-floral-berry border border-floral-rose/40">
                          Fresh Blooms
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-floral-text shadow-delicate">
                          $95
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-floral-text truncate">
                        English Garden Rose Bouquet
                      </h4>
                      <p className="text-[11px] text-floral-text/70 mt-0.5 truncate">Botanique Atelier • Floral</p>
                    </div>
                  </div>
                </div>

                {/* Column 2 - Shifted slightly down */}
                <div className="space-y-4 pt-6 sm:pt-10">
                  {/* Pin 3 - Reserved state example */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[1/1] relative overflow-hidden bg-floral-petal/30">
                      <img
                        src="https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=600&q=80"
                        alt="Gold Huggies"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 left-2.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-floral-sage text-floral-botanical border border-floral-botanical/30 shadow-delicate flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-floral-botanical" />
                          <span>Reserved ♡</span>
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 right-2.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/95 text-floral-text shadow-delicate">
                          $175
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-floral-text truncate">
                        14k Solid Gold Huggies
                      </h4>
                      <p className="text-[11px] text-floral-text/70 mt-0.5 truncate">Fine Jewellery • Would love</p>
                    </div>
                  </div>

                  {/* Pin 4 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[3/4] relative overflow-hidden bg-floral-petal/30">
                      <img
                        src="https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80"
                        alt="Botanical Lavender Candle"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-floral-text shadow-delicate">
                          $48
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-floral-text truncate">
                        French Lavender Candle
                      </h4>
                      <p className="text-[11px] text-floral-text/70 mt-0.5 truncate">Apothecary Home • Scented</p>
                    </div>
                  </div>
                </div>

                {/* Column 3 - Desktop only */}
                <div className="hidden sm:block space-y-4 pt-2">
                  {/* Pin 5 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[4/5] relative overflow-hidden bg-floral-petal/30">
                      <img
                        src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80"
                        alt="Botanical Vineyard Experience"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 right-2.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-floral-peach text-floral-dusty border border-floral-rose/30 shadow-delicate">
                          Experience
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-floral-text shadow-delicate">
                          $195
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-floral-text truncate">
                        Vineyard Lunch & Tasting
                      </h4>
                      <p className="text-[11px] text-floral-text/70 mt-0.5 truncate">Sanctuary • Memories</p>
                    </div>
                  </div>

                  {/* Pin 6 */}
                  <div className="group relative bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-1">
                    <div className="aspect-[1/1] relative overflow-hidden bg-floral-petal/30">
                      <img
                        src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80"
                        alt="Botanical Flora Book"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute bottom-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-floral-text shadow-delicate">
                          $45
                        </span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-serif font-bold text-xs text-floral-text truncate">
                        Botanical Flora Monograph
                      </h4>
                      <p className="text-[11px] text-floral-text/70 mt-0.5 truncate">Chronicle Editions • Hardcover</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Visual Discovery Feed Section (Pinterest-Inspired) */}
      <section id="inspiration-feed" className="py-20 bg-floral-petal/20 border-t border-floral-petal/80 relative">
        <PetalBackgroundAccent className="top-10 right-4" />
        <PetalBackgroundAccent className="bottom-12 left-4 scale-x-[-1]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10 relative z-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs uppercase tracking-widest text-floral-berry font-semibold flex items-center gap-1.5">
                <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
                <span>Botanical Gift Discovery & Moodboards</span>
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
                Explore Curated Gift Ideas
              </h2>
              <p className="text-sm text-floral-text/75 leading-relaxed">
                Browse hand-picked celebration inspiration with organic proportions, honest prices, and notes. Add any blossoming treasure directly to your registry.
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
                        ? 'bg-floral-berry text-white shadow-delicate ring-2 ring-floral-rose/40'
                        : 'bg-white hover:bg-floral-petal/50 text-floral-text/80 border border-floral-petal shadow-delicate'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pinterest Masonry Grid */}
          <div className="columns-2 sm:columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {filteredPins.map((pin) => {
              const isHearted = !!heartedPins[pin.id];
              return (
                <div
                  key={pin.id}
                  className="break-inside-avoid bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col group relative"
                >
                  {/* Image container with natural aspect ratio */}
                  <div className={`${pin.aspect} relative overflow-hidden bg-floral-petal/30`}>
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
                      className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-delicate transition-transform active:scale-90 ${
                        isHearted
                          ? 'bg-floral-berry text-white animate-heart-pop'
                          : 'bg-white/90 backdrop-blur-md text-floral-text/60 hover:text-floral-berry hover:bg-white'
                      }`}
                      title={isHearted ? 'Saved to inspiration' : 'Save idea'}
                    >
                      <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isHearted ? 'fill-current' : ''}`} />
                    </button>

                    {/* Priority badge or reserved badge */}
                    <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-col gap-1.5">
                      {pin.isReserved ? (
                        <span className="text-[9px] sm:text-[10px] font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-floral-sage text-floral-botanical border border-floral-botanical/30 shadow-delicate flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-floral-botanical" />
                          <span>Reserved ♡</span>
                        </span>
                      ) : (
                        <span
                          className={`text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full backdrop-blur-md shadow-delicate border ${
                            pin.priority === 'Must have'
                              ? 'bg-floral-petal/95 text-floral-berry border-floral-rose/40'
                              : pin.priority === 'Would love'
                              ? 'bg-floral-lavender/95 text-floral-dusty border-floral-lilac/50'
                              : 'bg-white/95 text-floral-text/80 border-floral-petal'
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
                        className="flex-1 py-2 px-3 rounded-full bg-white/95 hover:bg-white text-floral-text text-xs font-semibold text-center shadow-soft backdrop-blur-sm transition-all"
                      >
                        Pin to My Wishlist ♡
                      </a>
                    </div>
                  </div>

                  {/* Pin Details */}
                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-1.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-floral-text/60 font-medium">
                        <span className="truncate max-w-[100px]">{pin.brand}</span>
                        <span className="font-serif font-bold text-xs sm:text-sm text-floral-text">
                          {pin.currency}{pin.price}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-xs sm:text-sm text-floral-text group-hover:text-floral-berry transition-colors line-clamp-1">
                        {pin.title}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-floral-text/75 line-clamp-2 leading-relaxed">
                        {pin.note}
                      </p>
                    </div>

                    <div className="pt-1.5 border-t border-floral-petal flex items-center justify-between text-[10px] sm:text-[11px]">
                      <span className="text-floral-text/60 truncate max-w-[90px]">{pin.category}</span>
                      <a
                        href="/signup"
                        className="text-floral-berry font-semibold hover:underline flex items-center gap-0.5 shrink-0"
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
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-floral-berry hover:bg-plum-900 text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all"
            >
              <span>Create Your Own Personal Wishlist Board</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

        </div>
      </section>

      {/* Romantic Botanical Intermission */}
      <FloralDivider text="Make room for wishes to bloom." className="py-12" />

      {/* Visual Storytelling Section: The Giftwish Experience */}
      <section id="how-it-works" className="py-24 bg-floral-petal/30 border-t border-floral-petal/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-20">
          
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <span className="text-xs uppercase tracking-widest text-floral-berry font-semibold px-4 py-1.5 rounded-full bg-white border border-floral-rose/40 inline-flex items-center gap-1.5 shadow-delicate">
              <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
              <span>A Thoughtful Visual Journey</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-floral-text tracking-tight leading-tight">
              Gifting should feel like a <span className="italic font-normal text-floral-dusty">celebration</span>, not a chore.
            </h2>
            <p className="text-base sm:text-lg text-floral-text/80 leading-relaxed">
              How Giftwish transforms awkward guessing and duplicate returns into personal memories, effortless discovery, and preserved surprises.
            </p>
          </div>

          {/* Story Chapter 1: Pin What You Truly Adore */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-floral-dusty">
                <span className="w-6 h-[1.5px] bg-floral-dusty inline-block" />
                <span>Chapter 01 — Personal Wishlists</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-floral-text">
                Pin what you love as easily as gathering fresh petals.
              </h3>
              <p className="text-sm sm:text-base text-floral-text/80 leading-relaxed">
                Whether it is an artisanal ceramic pitcher from a local studio, a cozy weekend cabin getaway, or a favorite perfume, capture every detail. Add exact photos, colors, sizes, and personal notes so your loved ones know exactly what brings you joy.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-floral-petal text-floral-text/80">
                  📸 Screenshot & photo upload
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-floral-petal text-floral-text/80">
                  🔗 Instant link scrape
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-floral-petal text-floral-text/80">
                  🏷️ Exact sizing & scent preferences
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="relative p-3 bg-white rounded-3xl border border-floral-petal shadow-soft-lg transform hover:-translate-y-1 transition-all">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1000&q=80"
                    alt="Pinning a favorite item"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-floral-petal">Just Pinned</p>
                      <h4 className="font-serif font-bold text-base sm:text-lg">Speckled Ceramic Teapot & Cups</h4>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white text-floral-text shadow-soft">
                      $85 • Must Have
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Story Chapter 2: Atmospheric Celebration Registries */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-6 order-1">
              <div className="grid grid-cols-2 gap-3 p-3 bg-white rounded-3xl border border-cream-300 shadow-soft-lg">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80"
                    alt="Wedding Romance"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 text-white">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cream-100/90 text-taupe-700">Wedding</span>
                    <p className="font-serif text-xs font-bold mt-1">Garden Arch Vows</p>
                  </div>
                </div>
                <div className="aspect-[3/4] rounded-2xl overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80"
                    alt="Birthday Party"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 text-white">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-butter-100/90 text-butter-700">Birthday</span>
                    <p className="font-serif text-xs font-bold mt-1">Maya&apos;s 28th Soirée</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5 order-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-berry-700">
                <span className="w-6 h-[1.5px] bg-berry-600 inline-block" />
                <span>Chapter 02 — Celebration Moodboards</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-ink-950">
                Every event receives its own aesthetic mini-world.
              </h3>
              <p className="text-sm sm:text-base text-taupe-600 leading-relaxed">
                Giftwish does not force a sterile spreadsheet onto life’s most cherished celebrations. Whether you are celebrating a candlelit wedding, an autumn milestone birthday, a cozy housewarming, or a baby shower, each registry adapts with custom themes, covers, countdowns, and atmosphere.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-lavender-50 border border-lavender-200 text-taupe-700">
                  ✨ Unique theme colorways
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-lavender-50 border border-lavender-200 text-taupe-700">
                  ⏳ Live milestone countdowns
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-lavender-50 border border-lavender-200 text-taupe-700">
                  📱 One-click WhatsApp sharing
                </span>
              </div>
            </div>
          </div>

          {/* Story Chapter 3: Zero Duplicates & Surprise Protection */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mint-600">
                <span className="w-6 h-[1.5px] bg-mint-500 inline-block" />
                <span>Chapter 03 — Seamless Gifting & Surprises</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-ink-950">
                Guests reserve in seconds. Surprises remain untouched.
              </h3>
              <p className="text-sm sm:text-base text-taupe-600 leading-relaxed">
                Guests open your link on their phone—no account required. When someone reserves an item, Giftwish locks it atomically to prevent duplicate purchases. Best of all, who bought what and their personal notes remain secret from the celebrant until celebration day!
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-mint-50 border border-mint-200 text-taupe-700">
                  🔒 Atomic duplicate lock
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-mint-50 border border-mint-200 text-taupe-700">
                  💌 Secret cancellation tokens
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-mint-50 border border-mint-200 text-taupe-700">
                  🎁 Surprise preserved for the host
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft-lg space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-cream-200">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-mint-500 animate-gentle-pulse" />
                    <span className="text-xs font-semibold text-ink-900">Live Reservation Demo</span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-mint-50 text-mint-700 border border-mint-200">
                    Zero Duplicates
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-serif text-sm font-bold text-ink-950">14k Solid Gold Huggie Hoops</p>
                    <span className="text-xs font-semibold text-mint-700 bg-mint-100 px-2 py-0.5 rounded-full">
                      ✓ Reserved
                    </span>
                  </div>
                  <p className="text-xs text-taupe-600">
                    Reserved by guest with secret token. Subsequent guests see this item marked unavailable, preventing duplicates.
                  </p>
                </div>
                <p className="text-[11px] text-taupe-500 italic text-center">
                  Host view: item shows as Reserved, but guest name and secret card remain hidden ♡
                </p>
              </div>
            </div>
          </div>

          {/* Story Chapter 4: One-Tap WhatsApp & QR Sharing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-6 order-1">
              <div className="p-4 sm:p-6 bg-white rounded-3xl border border-cream-300 shadow-soft-lg space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-cream-200">
                  <span className="text-xs font-bold text-ink-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5 text-coral-500" />
                    <span>WhatsApp Invitation Preview</span>
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    One-Tap Send
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-ink-900 space-y-2 text-xs sm:text-sm font-sans leading-relaxed">
                  <p className="font-medium text-ink-950">
                    ✨ &quot;Hey everyone! I&apos;ve curated our celebration moodboard on Giftwish so you can see a few things we&apos;d cherish for our special day...&quot;
                  </p>
                  <p className="text-emerald-700 font-semibold underline text-xs">
                    giftwish.app/w/maya-birthday-2026
                  </p>
                </div>
                <p className="text-[11px] text-taupe-500 text-center">
                  Includes automatic QR code download for invitations and table cards
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5 order-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600">
                <span className="w-6 h-[1.5px] bg-emerald-500 inline-block" />
                <span>Chapter 04 — Effortless Sharing</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-ink-950">
                Share in one tap. No apps or signups for your guests.
              </h3>
              <p className="text-sm sm:text-base text-taupe-600 leading-relaxed">
                Send your link straight to WhatsApp, iMessage, Instagram, or print the custom QR code on your physical invitations. Guests can explore your wishes in their local currency, filter by their personal comfort budget, and reserve in under ten seconds.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-taupe-700">
                  💬 Ready-made WhatsApp text
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-taupe-700">
                  📱 Mobile web friendly
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-taupe-700">
                  💱 Live multi-currency display
                </span>
              </div>
            </div>
          </div>

          {/* Story Chapter 5: Lifelong Memories & Digital Scrapbook */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600">
                <span className="w-6 h-[1.5px] bg-sky-500 inline-block" />
                <span>Chapter 05 — Memories & Vision Boards</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-ink-950">
                A personal sanctuary for dreams, goals, and lifelong memories.
              </h3>
              <p className="text-sm sm:text-base text-taupe-600 leading-relaxed">
                Giftwish lives with you beyond a single day. Maintain a private lifetime bucket list for personal adventures, career milestones, creative dreams, and cherished gifts you plan to treat yourself to down the road.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-taupe-700">
                  🌍 Travel & experience goals
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-taupe-700">
                  📖 Books, skills, & personal treats
                </span>
                <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-taupe-700">
                  🕊️ Private & peaceful vision board
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="grid grid-cols-2 gap-3 p-3 bg-white rounded-3xl border border-cream-300 shadow-soft-lg">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden relative group">
                  <img
                    src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80"
                    alt="Kyoto Japan"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-sky-500/90 text-white">Travel Dream</span>
                    <h4 className="font-serif text-xs sm:text-sm font-bold mt-1">Kyoto Autumn Temples</h4>
                  </div>
                </div>

                <div className="aspect-[4/5] rounded-2xl overflow-hidden relative group">
                  <img
                    src="https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=600&q=80"
                    alt="Tuscan Wine Tour"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-coral-500/90 text-white">Experience</span>
                    <h4 className="font-serif text-xs sm:text-sm font-bold mt-1">Tuscan Vineyard Harvest</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Romantic Botanical Intermission */}
      <FloralDivider text="Every celebration deserves a little magic." className="py-12" />

      {/* Visual Collections Showcase */}
      <section className="py-20 bg-floral-ivory border-t border-floral-petal/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs uppercase tracking-widest text-floral-berry font-semibold flex items-center justify-center gap-1.5">
              <FlowerIcon className="w-3.5 h-3.5 text-floral-dusty" />
              <span>Blossoming Celebration Moodboards</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              One Sanctuary for Every Milestone
            </h2>
            <p className="text-base text-floral-text/75">
              Each event gets its own distinctive botanical atmosphere, customizable cover, live countdown timer, and shareable QR code.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Collection 1: Birthday */}
            <div className="bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all group">
              <div className="h-48 relative bg-floral-petal/30 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80"
                  alt="Birthday Celebration"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-floral-butter text-floral-text border border-floral-butter shadow-delicate">
                    Birthday
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="font-serif font-bold text-lg">Maya&apos;s Wildflower Soirée ♡</h4>
                  <p className="text-xs text-white/80">Golden hour garden gathering</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-floral-text/80 leading-relaxed">
                  Curated with stoneware bud vases, soft rose throws, honeyed candles, and gold jewelry.
                </p>
                <div className="flex items-center justify-between text-xs text-floral-text/60 pt-2 border-t border-floral-petal">
                  <span>8 wishes pinned</span>
                  <span className="text-floral-berry font-semibold flex items-center gap-1">
                    <FlowerIcon className="w-3 h-3 text-floral-dusty" />
                    <span>Live Registry</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Collection 2: Wedding */}
            <div className="bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all group">
              <div className="h-48 relative bg-floral-petal/30 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80"
                  alt="Wedding Registry"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white text-floral-text border border-floral-petal shadow-delicate">
                    Wedding
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="font-serif font-bold text-lg">Garden Romance Registry ♡</h4>
                  <p className="text-xs text-white/80">Olive grove vows & champagne toast</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-floral-text/80 leading-relaxed">
                  Eucalyptus florals, heirloom copper cookware, botanical dinnerware, and fine honeymoon dinners.
                </p>
                <div className="flex items-center justify-between text-xs text-floral-text/60 pt-2 border-t border-floral-petal">
                  <span>14 wishes pinned</span>
                  <span className="text-floral-berry font-semibold flex items-center gap-1">
                    <FlowerIcon className="w-3 h-3 text-floral-dusty" />
                    <span>Live Registry</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Collection 3: Bucket List Dream Board */}
            <div className="bg-white rounded-3xl overflow-hidden border border-floral-petal shadow-delicate hover:shadow-soft-lg transition-all group">
              <div className="h-48 relative bg-floral-petal/30 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"
                  alt="Personal Bucket List"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-floral-lavender text-floral-dusty border border-floral-lilac/40 shadow-delicate">
                    Vision Board
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h4 className="font-serif font-bold text-lg">Blossoming Life Dreams</h4>
                  <p className="text-xs text-white/80">Private digital scrapbook</p>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <p className="text-xs text-floral-text/80 leading-relaxed">
                  Ceramic wheel residencies, countryside retreats, lifetime books, and passions outside specific celebrations.
                </p>
                <div className="flex items-center justify-between text-xs text-floral-text/60 pt-2 border-t border-floral-petal">
                  <span>Private sanctuary</span>
                  <span className="text-floral-dusty font-semibold flex items-center gap-1">
                    <FlowerIcon className="w-3 h-3 text-floral-dusty" />
                    <span>Vision Board</span>
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Thoughtfully Engineered Features Section */}
      <section id="features" className="py-24 bg-floral-petal/25 border-t border-floral-petal/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs uppercase tracking-widest text-floral-berry font-semibold flex items-center justify-center gap-1.5">
              <BotanicalSprig className="w-4 h-4 text-floral-botanical" />
              <span>Thoughtfully Engineered</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              Why Gifting on Giftwish Feels Magic
            </h2>
            <p className="text-base text-floral-text/75">
              Crafted with warm botanical aesthetics and atomic database integrity to eliminate gifting anxiety for both you and your guests.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 border border-floral-petal shadow-delicate space-y-4 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-floral-petal border border-floral-rose/30 text-floral-berry flex items-center justify-center">
                <Gift className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-floral-text">Botanical Moodboards</h3>
              <p className="text-sm text-floral-text/75 leading-relaxed">
                Include photos, exact brands, colors, sizes, scents, models, and personal notes so there is never any guesswork.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-floral-petal shadow-delicate space-y-4 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-floral-lavender border border-floral-lilac/30 text-floral-dusty flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-floral-text">Multiple Celebrations</h3>
              <p className="text-sm text-floral-text/75 leading-relaxed">
                Manage separate registries for your Birthday, Engagement, Wedding, Housewarming, and festive gatherings in one place.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-floral-petal shadow-delicate space-y-4 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-floral-sage border border-floral-botanical/30 text-floral-botanical flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-floral-text">Zero Duplicates Guarantee</h3>
              <p className="text-sm text-floral-text/75 leading-relaxed">
                Powered by atomic database transactions. Once a guest reserves a gift, it immediately locks out for everyone else.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-floral-petal shadow-delicate space-y-4 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-floral-lavender border border-floral-lilac/30 text-floral-dusty flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-floral-text">Surprise-Preserving Privacy</h3>
              <p className="text-sm text-floral-text/75 leading-relaxed">
                You will see that an item is reserved, but guest identities and surprise messages remain strictly hidden from you until celebration day.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-floral-petal shadow-delicate space-y-4 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-floral-butter border border-amber-200 text-amber-700 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-floral-text">Multi-Currency Guest Browsing</h3>
              <p className="text-sm text-floral-text/75 leading-relaxed">
                Guests can browse all gifts freely or filter by comfortable budget ranges in USD, EUR, GBP, INR, CAD, and more.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-floral-petal shadow-delicate space-y-4 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-2xl bg-floral-petal border border-floral-rose/30 text-floral-berry flex items-center justify-center">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-floral-text">Personal Vision Board</h3>
              <p className="text-sm text-floral-text/75 leading-relaxed">
                A private sanctuary for your personal travel dreams, life experiences, things to buy, and goals outside of specific celebrations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-24 bg-floral-ivory border-t border-floral-petal/80 relative overflow-hidden">
        <FloralCorner className="absolute top-4 left-4 w-24 h-24 text-floral-dusty/30 pointer-events-none hidden sm:block" />
        <FloralCorner className="absolute bottom-4 right-4 w-24 h-24 text-floral-dusty/30 rotate-180 pointer-events-none hidden sm:block" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
          <div className="w-16 h-16 rounded-full bg-floral-petal border border-floral-rose/40 text-floral-berry mx-auto flex items-center justify-center shadow-delicate">
            <FlowerIcon className="w-8 h-8 text-floral-dusty" />
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-floral-text">
            Ready to let your wishes <span className="italic font-normal text-floral-dusty">bloom</span>?
          </h2>
          <p className="text-base sm:text-lg text-floral-text/75 max-w-xl mx-auto leading-relaxed">
            Join Giftwish today. It takes less than two minutes to plant your dream registry and share with the people who make life beautiful.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-floral-berry via-floral-dusty to-floral-berry hover:from-floral-dusty hover:to-floral-berry text-white font-semibold text-base shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 group"
            >
              <FlowerIcon className="w-4 h-4 text-floral-petal group-hover:rotate-12 transition-transform" />
              <span>Let your wishes bloom ♡</span>
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </a>
            <a
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white hover:bg-floral-petal/30 text-floral-text border border-floral-petal font-semibold text-base shadow-delicate transition-all"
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
