export interface EventTheme {
  type: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  accentBg: string;
  accentText: string;
  cardBorder: string;
  gradientOverlay: string;
  heroTint: string;
  tagline: string;
  covers: { name: string; url: string }[];
}

export const EVENT_THEMES: Record<string, EventTheme> = {
  Birthday: {
    type: 'Birthday',
    badgeBg: 'bg-butter-100',
    badgeText: 'text-butter-700',
    badgeBorder: 'border-butter-200',
    accentBg: 'bg-coral-500',
    accentText: 'text-coral-600',
    cardBorder: 'hover:border-butter-300',
    gradientOverlay: 'from-black/70 via-black/30 to-transparent',
    heroTint: 'from-butter-50/80 via-peach-50/50 to-cream-100',
    tagline: 'Another beautiful chapter begins',
    covers: [
      {
        name: 'Confetti & Cake',
        url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Warm Celebration Balloons',
        url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Cozy Afternoon Tea & Pastries',
        url: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Wedding: {
    type: 'Wedding',
    badgeBg: 'bg-cream-100',
    badgeText: 'text-taupe-700',
    badgeBorder: 'border-cream-300',
    accentBg: 'bg-coral-500',
    accentText: 'text-coral-600',
    cardBorder: 'hover:border-cream-400',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-cream-100 via-peach-50/40 to-cream-100',
    tagline: 'Two lives, one shared celebration',
    covers: [
      {
        name: 'Floral Romance & White Roses',
        url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Outdoor Garden Arch',
        url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Candlelit Reception Table',
        url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Engagement: {
    type: 'Engagement',
    badgeBg: 'bg-lavender-100',
    badgeText: 'text-lavender-700',
    badgeBorder: 'border-lavender-200',
    accentBg: 'bg-lavender-600',
    accentText: 'text-lavender-700',
    cardBorder: 'hover:border-lavender-300',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-lavender-50/80 via-peach-50/40 to-cream-100',
    tagline: 'Celebrating a lifetime promise',
    covers: [
      {
        name: 'Golden Hour Toast',
        url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Soft Lavender & Blooms',
        url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Anniversary: {
    type: 'Anniversary',
    badgeBg: 'bg-peach-100',
    badgeText: 'text-coral-600',
    badgeBorder: 'border-peach-200',
    accentBg: 'bg-coral-500',
    accentText: 'text-coral-600',
    cardBorder: 'hover:border-peach-300',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-peach-50/80 via-butter-50/50 to-cream-100',
    tagline: 'Cherishing every milestone together',
    covers: [
      {
        name: 'Candlelit Intimate Dinner',
        url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Sunset Seaside Walk',
        url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  'Baby shower': {
    type: 'Baby shower',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-700',
    badgeBorder: 'border-sky-200',
    accentBg: 'bg-sky-600',
    accentText: 'text-sky-700',
    cardBorder: 'hover:border-sky-300',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-sky-50/80 via-mint-50/40 to-cream-100',
    tagline: 'Welcoming a sweet little miracle',
    covers: [
      {
        name: 'Cozy Nursery Pastel',
        url: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Soft Clouds & Toys',
        url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Graduation: {
    type: 'Graduation',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-700',
    badgeBorder: 'border-sky-200',
    accentBg: 'bg-coral-500',
    accentText: 'text-coral-600',
    cardBorder: 'hover:border-sky-300',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-sky-50/80 via-butter-50/50 to-cream-100',
    tagline: 'Honoring hard work and bright horizons',
    covers: [
      {
        name: 'Graduation Cap & Sunburst',
        url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Books & University Library',
        url: 'https://images.unsplash.com/photo-1507842229458-7c4a1795c477?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Housewarming: {
    type: 'Housewarming',
    badgeBg: 'bg-mint-100',
    badgeText: 'text-mint-700',
    badgeBorder: 'border-mint-200',
    accentBg: 'bg-mint-600',
    accentText: 'text-mint-700',
    cardBorder: 'hover:border-mint-300',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-mint-50/80 via-cream-100 to-peach-50/50',
    tagline: 'Making a new house a warm home',
    covers: [
      {
        name: 'Botanical Living Space',
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Cozy Kitchen & Coffee Bar',
        url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Festival: {
    type: 'Festival',
    badgeBg: 'bg-peach-100',
    badgeText: 'text-coral-600',
    badgeBorder: 'border-peach-200',
    accentBg: 'bg-coral-500',
    accentText: 'text-coral-600',
    cardBorder: 'hover:border-peach-300',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-peach-50/80 via-butter-50/50 to-cream-100',
    tagline: 'Sharing warmth and festive blessings',
    covers: [
      {
        name: 'Festival Lights & Glow',
        url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Warm Holiday Table',
        url: 'https://images.unsplash.com/photo-1543362906-acfc16c67564?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Retirement: {
    type: 'Retirement',
    badgeBg: 'bg-butter-100',
    badgeText: 'text-butter-700',
    badgeBorder: 'border-butter-200',
    accentBg: 'bg-coral-500',
    accentText: 'text-coral-600',
    cardBorder: 'hover:border-butter-300',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-butter-50/80 via-peach-50/40 to-cream-100',
    tagline: 'Celebrating a lifetime of achievements and golden horizons',
    covers: [
      {
        name: 'Golden Coastal Sunset',
        url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Travel Luggage & Adventure Map',
        url: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
  Other: {
    type: 'Other',
    badgeBg: 'bg-cream-200',
    badgeText: 'text-taupe-700',
    badgeBorder: 'border-cream-300',
    accentBg: 'bg-coral-500',
    accentText: 'text-coral-600',
    cardBorder: 'hover:border-cream-400',
    gradientOverlay: 'from-black/75 via-black/30 to-transparent',
    heroTint: 'from-cream-100 via-peach-50/40 to-cream-100',
    tagline: 'A special moment worth celebrating',
    covers: [
      {
        name: 'Golden Sunset Glow',
        url: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?auto=format&fit=crop&w=1200&q=80',
      },
      {
        name: 'Aesthetic Still Life',
        url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      },
    ],
  },
};

export function getEventTheme(type?: string): EventTheme {
  if (!type || !EVENT_THEMES[type]) {
    return EVENT_THEMES.Other;
  }
  return EVENT_THEMES[type];
}

// Preset aesthetic gift photos for effortless "Add a Wish"
export const PRESET_GIFT_IMAGES = [
  {
    name: 'Artisan Ceramic Mug',
    category: 'Home & Decor',
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Scented Candle',
    category: 'Beauty & Perfume',
    url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Luxury Perfume',
    category: 'Beauty & Perfume',
    url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Gold Ring / Jewelry',
    category: 'Jewellery',
    url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Over-Ear Headphones',
    category: 'Technology',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Leather Tote Bag',
    category: 'Bags & Accessories',
    url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Hardcover Art Book',
    category: 'Books',
    url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Espresso Machine',
    category: 'Home & Decor',
    url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Weekend Getaway Experience',
    category: 'Experiences',
    url: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Plant in Terracotta Pot',
    category: 'Home & Decor',
    url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80',
  },
];
