'use client';

import React, { useState, useEffect } from 'react';
import { PRESET_GIFT_IMAGES } from '@/lib/eventThemes';
import { FlowerIcon, BotanicalSprig } from '@/components/FloralDecorations';
import {
  X,
  Upload,
  Link as LinkIcon,
  Sparkles,
  Loader2,
  Image as ImageIcon,
  Heart,
  Check,
} from 'lucide-react';

interface GiftItem {
  id?: string;
  title: string;
  image_url?: string;
  product_url?: string;
  brand?: string;
  description?: string;
  price?: number | string;
  currency?: string;
  min_budget?: number | string;
  max_budget?: number | string;
  category: string;
  color_preference?: string;
  size_preference?: string;
  model_spec?: string;
  scent_or_flavor?: string;
  personal_notes?: string;
  priority: string;
  quantity_desired: number;
  deadline?: string;
}

interface AddEditGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  eventId: string;
  initialData?: GiftItem | null;
}

const CATEGORIES = [
  'Home & Decor',
  'Beauty & Perfume',
  'Fashion',
  'Jewellery',
  'Bags & Accessories',
  'Technology',
  'Books',
  'Experiences',
  'Travel',
  'Kitchen & Dining',
  'Other',
];

const PRIORITIES = [
  { label: 'Must have', desc: 'Highest priority' },
  { label: 'Would love', desc: 'Cherished wish' },
  { label: 'Just an idea', desc: 'Nice to have' },
];

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'INR', symbol: '₹' },
  { code: 'CAD', symbol: 'CA$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'JPY', symbol: '¥' },
  { code: 'SGD', symbol: 'S$' },
  { code: 'AED', symbol: 'AED' },
];

export default function AddEditGiftModal({
  isOpen,
  onClose,
  onSuccess,
  eventId,
  initialData,
}: AddEditGiftModalProps) {
  const [formData, setFormData] = useState<GiftItem>({
    title: '',
    image_url: '',
    product_url: '',
    brand: '',
    description: '',
    price: '',
    currency: 'USD',
    min_budget: '',
    max_budget: '',
    category: 'Home & Decor',
    color_preference: '',
    size_preference: '',
    model_spec: '',
    scent_or_flavor: '',
    personal_notes: '',
    priority: 'Would love',
    quantity_desired: 1,
    deadline: '',
  });

  const [loading, setLoading] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showPresetPicker, setShowPresetPicker] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        price: initialData.price !== undefined && initialData.price !== null ? initialData.price : '',
        min_budget: initialData.min_budget !== undefined && initialData.min_budget !== null ? initialData.min_budget : '',
        max_budget: initialData.max_budget !== undefined && initialData.max_budget !== null ? initialData.max_budget : '',
      });
    } else {
      setFormData({
        title: '',
        image_url: '',
        product_url: '',
        brand: '',
        description: '',
        price: '',
        currency: 'USD',
        min_budget: '',
        max_budget: '',
        category: 'Home & Decor',
        color_preference: '',
        size_preference: '',
        model_spec: '',
        scent_or_flavor: '',
        personal_notes: '',
        priority: 'Would love',
        quantity_desired: 1,
        deadline: '',
      });
    }
    setError('');
    setShowPresetPicker(false);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Auto fetch metadata from product URL
  const handleAutoFetch = async () => {
    if (!formData.product_url) {
      setError('Please paste a product URL first.');
      return;
    }
    setError('');
    setScraping(true);
    try {
      const res = await fetch('/api/scrape-metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: formData.product_url }),
      });
      const data = await res.json();
      if (res.ok) {
        setFormData((prev) => ({
          ...prev,
          title: prev.title || data.title || '',
          image_url: prev.image_url || data.image_url || '',
          brand: prev.brand || data.brand || '',
          description: prev.description || data.description || '',
          price: prev.price !== '' ? prev.price : (data.price || ''),
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScraping(false);
    }
  };

  // Handle local image upload from device gallery or camera
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data,
      });
      const resJson = await res.json();
      if (res.ok && resJson.url) {
        setFormData((prev) => ({ ...prev, image_url: resJson.url }));
      } else {
        setError(resJson.error || 'Failed to upload photo');
      }
    } catch (err) {
      setError('Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Gift title is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const url = initialData?.id ? `/api/items/${initialData.id}` : `/api/events/${eventId}/items`;
      const method = initialData?.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          title: formData.title.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save gift item');
      } else {
        onSuccess();
        onClose();
      }
    } catch (err: any) {
      setError('An unexpected error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink-950/45 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-soft-xl border border-floral-rose/30 relative my-auto overflow-hidden animate-fade-in">
        
        {/* Modal Header (Fixed) */}
        <div className="p-5 sm:px-8 sm:pt-6 sm:pb-4 border-b border-floral-rose/20 shrink-0 relative bg-white">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full text-floral-text/50 hover:text-floral-text hover:bg-floral-petal/30 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-1 pr-8">
            <span className="text-xs uppercase tracking-widest text-floral-dusty font-semibold flex items-center gap-1.5">
              <FlowerIcon className="w-4 h-4 text-floral-dusty" />
              <span>{initialData ? 'Update Gift' : 'Curate Wishlist Item ✿'}</span>
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-floral-text">
              {initialData ? 'Edit Gift Details' : 'Add Something You Truly Love ♡'}
            </h3>
            <p className="text-xs sm:text-sm text-floral-text/75 italic font-serif">
              &ldquo;Little wishes. Beautiful moments.&rdquo; Save details, notes, and preferences for your guests.
            </p>
          </div>
        </div>

        {error && (
          <div className="mx-6 sm:mx-8 mt-4 p-3 text-xs bg-red-50 border border-red-200 text-red-800 rounded-2xl">
            {error}
          </div>
        )}

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="p-6 sm:p-8 space-y-5 overflow-y-auto flex-1">
            {/* Product Link + Auto Fetch */}
            <div className="p-4 bg-floral-petal/25 rounded-2xl border border-floral-rose/25 space-y-2">
              <label className="text-xs font-semibold text-floral-text">
                Have an online store link? (Optional)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <LinkIcon className="absolute left-3.5 top-3 w-4 h-4 text-floral-text/45" />
                  <input
                    type="url"
                    placeholder="Paste URL (Amazon, Sephora, Zara, Etsy, etc.)"
                    value={formData.product_url || ''}
                    onChange={(e) => setFormData({ ...formData, product_url: e.target.value })}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-floral-rose/25 bg-white text-xs sm:text-sm focus:border-floral-rose outline-none text-floral-text"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAutoFetch}
                  disabled={scraping || !formData.product_url}
                  className="px-4 py-2.5 rounded-xl bg-floral-petal hover:bg-floral-petal/80 text-floral-berry text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-all border border-floral-rose/30 shrink-0"
                >
                  {scraping ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-floral-berry" /> Fetching...
                    </>
                  ) : (
                    <>
                      <FlowerIcon className="w-3.5 h-3.5 text-floral-berry" /> Autofill
                    </>
                  )}
                </button>
              </div>
            </div>

          {/* Title & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">
                Gift Name <span className="text-floral-berry">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Stoneware Ceramic Teapot & Cups"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none transition-all text-floral-text"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-floral-text">Brand or Store</label>
              <input
                type="text"
                placeholder="e.g. Ceramic Workshop"
                value={formData.brand || ''}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose focus:bg-white outline-none text-floral-text"
              />
            </div>
          </div>

          {/* Photo / Product Image Selector with Quick Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-floral-text">Photo / Product Image</label>
              <button
                type="button"
                onClick={() => setShowPresetPicker(!showPresetPicker)}
                className="text-[11px] font-semibold text-floral-berry hover:text-floral-dusty underline"
              >
                {showPresetPicker ? 'Hide instant photo presets' : 'Browse instant photo presets'}
              </button>
            </div>

            {/* Instant Preset Picker Drawer */}
            {showPresetPicker && (
              <div className="p-3 bg-floral-petal/25 rounded-2xl border border-floral-rose/25 space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-floral-dusty block">
                  Select an aesthetic gift photo:
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {PRESET_GIFT_IMAGES.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          image_url: preset.url,
                          title: prev.title || preset.name,
                          category: preset.category || prev.category,
                        }));
                        setShowPresetPicker(false);
                      }}
                      className="group relative h-16 rounded-xl overflow-hidden border border-cream-300 hover:border-coral-400"
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[9px] text-white p-0.5 truncate text-center">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 items-center">
              {formData.image_url ? (
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden border border-cream-300 bg-cream-100 shrink-0">
                  <img
                    src={formData.image_url}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, image_url: '' })}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-cream-300 bg-cream-50 flex flex-col items-center justify-center text-taupe-400 shrink-0">
                  <ImageIcon className="w-6 h-6 mb-1 text-taupe-400" />
                  <span className="text-[10px]">No image</span>
                </div>
              )}

              <div className="flex-1 w-full space-y-2">
                <input
                  type="text"
                  placeholder="Paste an image web URL (https://...)"
                  value={formData.image_url || ''}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
                />
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-cream-100 border border-cream-300 text-ink-900 text-xs font-medium transition-colors shadow-delicate">
                    <Upload className="w-3.5 h-3.5 text-coral-500" />
                    <span>{uploading ? 'Uploading...' : 'Upload Photo / Camera'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  <span className="text-[11px] text-taupe-500">From gallery or camera (JPG, PNG)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Category & Priority Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Wish Priority</label>
              <div className="grid grid-cols-3 gap-1.5">
                {PRIORITIES.map((p) => {
                  const isSelected = formData.priority === p.label;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setFormData({ ...formData, priority: p.label })}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold text-center border transition-all ${
                        isSelected
                          ? p.label === 'Must have'
                            ? 'bg-coral-500 text-white border-coral-500 shadow-delicate'
                            : 'bg-peach-100 text-coral-700 border-peach-300 shadow-delicate'
                          : 'bg-cream-50 hover:bg-cream-100 text-taupe-700 border-cream-300'
                      }`}
                    >
                      {p.label === 'Must have' && '♡ '}
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Price & Currency (For Owner Reference) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Estimated Price</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 75"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              />
              <p className="text-[10px] text-taupe-500">
                Hidden by default on guest cards to prevent financial pressure.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Currency</label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preferences & Specifics */}
          <div className="bg-cream-100/70 p-4 rounded-2xl border border-cream-300/80 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-taupe-500">
              Specific Preferences (Color, Size, Scent)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-medium text-taupe-700">Color</label>
                <input
                  type="text"
                  placeholder="e.g. Oatmeal, Sage"
                  value={formData.color_preference || ''}
                  onChange={(e) => setFormData({ ...formData, color_preference: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cream-300 bg-white outline-none mt-1"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-taupe-700">Size / Volume</label>
                <input
                  type="text"
                  placeholder="e.g. Medium / 750ml"
                  value={formData.size_preference || ''}
                  onChange={(e) => setFormData({ ...formData, size_preference: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cream-300 bg-white outline-none mt-1"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-taupe-700">Scent / Flavor</label>
                <input
                  type="text"
                  placeholder="e.g. Vanilla & Amber"
                  value={formData.scent_or_flavor || ''}
                  onChange={(e) => setFormData({ ...formData, scent_or_flavor: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cream-300 bg-white outline-none mt-1"
                />
              </div>
            </div>
          </div>

          {/* Personal Note for Guests */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-900">
              Personal Note for Guests
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Any color is fine, but oatmeal glaze is my absolute favorite!"
              value={formData.personal_notes || ''}
              onChange={(e) => setFormData({ ...formData, personal_notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none leading-relaxed"
            />
          </div>

          </div>

          {/* Sticky Modal Footer */}
          <div className="p-4 sm:px-8 bg-floral-petal/20 border-t border-floral-rose/20 shrink-0 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-floral-rose/30 text-floral-text/75 text-xs font-semibold hover:bg-floral-petal/30 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{initialData ? 'Save Changes' : 'Add to Wishlist ♡'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
