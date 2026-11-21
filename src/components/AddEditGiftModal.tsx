'use client';

import React, { useState, useEffect } from 'react';
import { X, Upload, Link as LinkIcon, Sparkles, Loader2, Image as ImageIcon } from 'lucide-react';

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
  'Beauty & Perfume',
  'Fashion',
  'Jewellery',
  'Bags & Accessories',
  'Technology',
  'Home & Decor',
  'Books',
  'Experiences',
  'Travel',
  'Other',
];

const PRIORITIES = ['Must have', 'Would love', 'Just an idea'];

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'INR', symbol: '₹' },
  { code: 'CAD', symbol: '$' },
  { code: 'AUD', symbol: '$' },
  { code: 'JPY', symbol: '¥' },
  { code: 'SGD', symbol: '$' },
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
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Auto fetch metadata from product URL
  const handleAutoFetch = async () => {
    if (!formData.product_url) {
      setError('Please enter a product URL first.');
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

  // Handle local image upload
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
      setError('Gift name is required');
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
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to save gift item');
      } else {
        onSuccess();
        onClose();
      }
    } catch (err: any) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-soft-xl border border-cream-300 relative my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-taupe-400 hover:text-ink-900 hover:bg-cream-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 mb-6">
          <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
            {initialData ? 'Update Gift' : 'New Wishlist Item'}
          </span>
          <h3 className="font-serif text-2xl font-bold text-ink-900">
            {initialData ? 'Edit Gift Details' : 'Add Something You Love ♡'}
          </h3>
          <p className="text-sm text-taupe-600">
            Provide the details so your loved ones can find exactly what you want.
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 text-xs bg-coral-50 border border-coral-200 text-coral-700 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Product Link + Auto Fetch */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink-900">Product Web Link (Optional)</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3.5 top-3 w-4 h-4 text-taupe-400" />
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.product_url || ''}
                  onChange={(e) => setFormData({ ...formData, product_url: e.target.value })}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none transition-all"
                />
              </div>
              <button
                type="button"
                onClick={handleAutoFetch}
                disabled={scraping || !formData.product_url}
                className="px-4 py-2.5 rounded-xl bg-peach-50 hover:bg-peach-100 text-ink-900 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-all border border-peach-200 shrink-0"
              >
                {scraping ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-coral-500" /> Autofilling...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-coral-500" /> Autofill Info
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-taupe-500">
              Paste a link from an online store to automatically fetch details.
            </p>
          </div>

          {/* Title & Brand */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">
                Gift Name <span className="text-coral-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Stoneware Serving Platter"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Brand / Store</label>
              <input
                type="text"
                placeholder="e.g. Ceramic Workshop"
                value={formData.brand || ''}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none transition-all"
              />
            </div>
          </div>

          {/* Image Upload or URL */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-ink-900">Photo / Product Image</label>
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
                  placeholder="Or paste an image web link (https://...)"
                  value={formData.image_url || ''}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
                />
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-cream-100 border border-cream-300 text-ink-900 text-xs font-medium transition-colors shadow-delicate">
                    <Upload className="w-3.5 h-3.5 text-coral-500" />
                    <span>{uploading ? 'Uploading...' : 'Upload from Device'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  <span className="text-[11px] text-taupe-500">JPG, PNG, WebP up to 5MB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Price, Currency, Category, Priority */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Estimated Price</label>
              <input
                type="number"
                step="0.01"
                placeholder="85"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Currency</label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 focus:bg-white outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-cream-100/60 p-4 rounded-2xl border border-cream-300/80 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-taupe-500">
              Preferences & Specifics (Optional)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-medium text-taupe-700">Color</label>
                <input
                  type="text"
                  placeholder="e.g. Oatmeal / Camel"
                  value={formData.color_preference || ''}
                  onChange={(e) => setFormData({ ...formData, color_preference: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cream-300 bg-white outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-taupe-700">Size / Volume</label>
                <input
                  type="text"
                  placeholder="e.g. Medium / 500ml"
                  value={formData.size_preference || ''}
                  onChange={(e) => setFormData({ ...formData, size_preference: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cream-300 bg-white outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-taupe-700">Scent / Flavor</label>
                <input
                  type="text"
                  placeholder="e.g. Lavender / Amber"
                  value={formData.scent_or_flavor || ''}
                  onChange={(e) => setFormData({ ...formData, scent_or_flavor: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cream-300 bg-white outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-taupe-700">Model / Edition</label>
                <input
                  type="text"
                  placeholder="e.g. Edition 2"
                  value={formData.model_spec || ''}
                  onChange={(e) => setFormData({ ...formData, model_spec: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-cream-300 bg-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Description & Personal Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Description</label>
              <textarea
                rows={2}
                placeholder="Product summary or key highlights..."
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Personal Note for Guests</label>
              <textarea
                rows={2}
                placeholder="e.g. Any color is fine, but oatmeal is my favorite!"
                value={formData.personal_notes || ''}
                onChange={(e) => setFormData({ ...formData, personal_notes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
              />
            </div>
          </div>

          {/* Quantity & Deadline */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Quantity Desired</label>
              <input
                type="number"
                min="1"
                max="99"
                value={formData.quantity_desired}
                onChange={(e) => setFormData({ ...formData, quantity_desired: parseInt(e.target.value, 10) || 1 })}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink-900">Optional Deadline</label>
              <input
                type="date"
                value={formData.deadline || ''}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 focus:bg-white outline-none"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-cream-300">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-cream-300 text-taupe-700 text-xs font-semibold hover:bg-cream-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-1.5 disabled:opacity-50"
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
