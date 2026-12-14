export interface InvitationTemplate {
  id: string;
  name: string;
  category: string;
  tagline: string;
  badgeBg: string;
  badgeText: string;
  heroGradient: string;
  accentColor: string;
  cardBg: string;
  fontClass: string;
  previewImage: string;
}

export const INVITATION_TEMPLATES: Record<string, InvitationTemplate> = {
  floral_romantic: {
    id: 'floral_romantic',
    name: 'Floral & Romantic',
    category: 'Romance & Weddings',
    tagline: 'Dreamy botanical petals, soft blush, and delicate rose lines',
    badgeBg: 'bg-floral-petal/90',
    badgeText: 'text-floral-berry',
    heroGradient: 'from-black/75 via-black/35 to-transparent',
    accentColor: '#8E224B',
    cardBg: 'bg-white/95',
    fontClass: 'font-serif',
    previewImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
  },
  baby_first_birthday: {
    id: 'baby_first_birthday',
    name: 'Baby & First Birthday',
    category: 'Little Milestones',
    tagline: 'Sweet pastel blush, butter yellow, and joyful first-year memories',
    badgeBg: 'bg-floral-peach/90',
    badgeText: 'text-amber-800',
    heroGradient: 'from-black/70 via-black/30 to-transparent',
    accentColor: '#C87997',
    cardBg: 'bg-white',
    fontClass: 'font-serif',
    previewImage: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80',
  },
  birthday: {
    id: 'birthday',
    name: 'Milestone Birthday Celebration',
    category: 'Birthdays',
    tagline: 'Vibrant celebration with golden toasts and cherished friendships',
    badgeBg: 'bg-floral-butter/90',
    badgeText: 'text-amber-900',
    heroGradient: 'from-black/75 via-black/40 to-transparent',
    accentColor: '#8E224B',
    cardBg: 'bg-white',
    fontClass: 'font-serif',
    previewImage: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
  },
  wedding: {
    id: 'wedding',
    name: 'Wedding & Engagement Story',
    category: 'Weddings',
    tagline: 'Romantic luxury with love story timeline and evening reception',
    badgeBg: 'bg-floral-petal/90',
    badgeText: 'text-floral-berry',
    heroGradient: 'from-black/80 via-black/45 to-transparent',
    accentColor: '#8E224B',
    cardBg: 'bg-white',
    fontClass: 'font-serif',
    previewImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
  },
  elegant_classic: {
    id: 'elegant_classic',
    name: 'Elegant & Classic',
    category: 'Galas & Dinners',
    tagline: 'Timeless luxury with deep plum typography and refined structure',
    badgeBg: 'bg-floral-ivory/95',
    badgeText: 'text-floral-text',
    heroGradient: 'from-black/80 via-black/40 to-transparent',
    accentColor: '#493743',
    cardBg: 'bg-white',
    fontClass: 'font-serif',
    previewImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
  },
  modern_minimal: {
    id: 'modern_minimal',
    name: 'Modern & Minimal',
    category: 'Contemporary',
    tagline: 'Clean aesthetic, serene spacing, and intentional photography',
    badgeBg: 'bg-white/95',
    badgeText: 'text-floral-text',
    heroGradient: 'from-black/70 via-black/30 to-transparent',
    accentColor: '#493743',
    cardBg: 'bg-white',
    fontClass: 'font-sans',
    previewImage: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80',
  },
  family_celebration: {
    id: 'family_celebration',
    name: 'Family Gathering & Housewarming',
    category: 'Family & Home',
    tagline: 'Warm sanctuary with sage botanicals, cozy feast, and togetherness',
    badgeBg: 'bg-floral-sage/90',
    badgeText: 'text-floral-botanical',
    heroGradient: 'from-black/75 via-black/35 to-transparent',
    accentColor: '#7D987C',
    cardBg: 'bg-white',
    fontClass: 'font-serif',
    previewImage: 'https://images.unsplash.com/photo-1543362906-acfc16c67564?auto=format&fit=crop&w=800&q=80',
  },
  playful_colorful: {
    id: 'playful_colorful',
    name: 'Playful & Colorful',
    category: 'Festivals & Parties',
    tagline: 'Joyful pops of peach, lilac, and confetti happiness',
    badgeBg: 'bg-floral-lavender/90',
    badgeText: 'text-purple-800',
    heroGradient: 'from-black/70 via-black/30 to-transparent',
    accentColor: '#C9B5E8',
    cardBg: 'bg-white',
    fontClass: 'font-sans',
    previewImage: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
  },
};

export const PALETTES = [
  { id: 'floral_blush', name: 'Petal Blush & Berry', primary: '#8E224B', secondary: '#F9E8EF' },
  { id: 'dusty_rose', name: 'Dusty Rose & Ivory', primary: '#C87997', secondary: '#FFFDF9' },
  { id: 'botanical_sage', name: 'Sage & Botanical Green', primary: '#7D987C', secondary: '#DDE9DA' },
  { id: 'soft_lilac', name: 'Lavender & Soft Lilac', primary: '#8A68B8', secondary: '#EEE8FA' },
  { id: 'warm_peach', name: 'Warm Peach & Butter', primary: '#D86B43', secondary: '#FCE5D5' },
  { id: 'butter_gold', name: 'Golden Celebration', primary: '#B8860B', secondary: '#FFF2C9' },
];

export function getTemplate(id?: string): InvitationTemplate {
  if (id && INVITATION_TEMPLATES[id]) {
    return INVITATION_TEMPLATES[id];
  }
  return INVITATION_TEMPLATES.floral_romantic;
}
