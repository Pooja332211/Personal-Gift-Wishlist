'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  FlowerIcon,
  BotanicalSprig,
  FloralCorner,
  FloralDivider,
} from '@/components/FloralDecorations';
import {
  Compass,
  Plus,
  Sparkles,
  ExternalLink,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  X,
  Search,
  Image as ImageIcon,
  Upload,
} from 'lucide-react';

const CATEGORIES = [
  'Travel',
  'Experiences',
  'Things to Buy',
  'Personal Goals',
  'Dreams',
  'Activities',
  'Restaurants',
  'Books',
  'Courses',
  'Other',
];

const STATUSES = ['Dreaming about it', 'Planning', 'In progress', 'Completed'];

const ASPECT_STYLES = [
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[1/1]',
  'aspect-[2/3]',
  'aspect-[3/4]',
];

export default function BucketListPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    image_url: '',
    description: '',
    link: '',
    category: 'Travel',
    estimated_cost: '',
    currency: 'USD',
    status: 'Dreaming about it',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [formError, setFormError] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setFormError('');
    try {
      const data = new FormData();
      data.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: data });
      const resJson = await res.json();
      if (res.ok && resJson.url) {
        setFormData((prev) => ({ ...prev, image_url: resJson.url }));
      } else {
        setFormError(resJson.error || 'Failed to upload photo');
      }
    } catch {
      setFormError('Error uploading photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const fetchBucketList = async () => {
    try {
      const res = await fetch('/api/bucket-list');
      if (!res.ok) {
        window.location.href = '/login';
        return;
      }
      const data = await res.json();
      setItems(data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBucketList();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      image_url: '',
      description: '',
      link: '',
      category: 'Travel',
      estimated_cost: '',
      currency: 'USD',
      status: 'Dreaming about it',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      image_url: item.image_url || '',
      description: item.description || '',
      link: item.link || '',
      category: item.category || 'Travel',
      estimated_cost: item.estimated_cost !== null ? item.estimated_cost : '',
      currency: item.currency || 'USD',
      status: item.status || 'Dreaming about it',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError('Title is required');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const url = editingItem ? `/api/bucket-list/${editingItem.id}` : '/api/bucket-list';
      const method = editingItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setModalOpen(false);
        fetchBucketList();
      } else {
        const d = await res.json();
        setFormError(d.error || 'Failed to save dream item');
      }
    } catch (err) {
      setFormError('An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}" from your vision board?`)) return;
    try {
      const res = await fetch(`/api/bucket-list/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
      }
    } catch (err) {
      alert('Failed to delete item');
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchDesc = item.description?.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });
  }, [items, statusFilter, categoryFilter, search]);

  return (
    <div className="min-h-screen bg-floral-ivory flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Header Strip */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-floral-rose/25">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-floral-dusty font-semibold flex items-center gap-1.5">
              <BotanicalSprig className="w-4 h-4 text-floral-botanical" />
              <span>Life Vision Board ✿</span>
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-floral-text">
              Personal Bucket List
            </h1>
            <p className="text-sm text-floral-text/75 italic font-serif">
              &ldquo;Celebrate the moments that blossom.&rdquo; Your sanctuary for travels, adventures, and cherished dreams.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs sm:text-sm font-semibold shadow-soft hover:shadow-soft-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <FlowerIcon className="w-4 h-4 text-white" />
            <span>Pin a New Dream ♡</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white rounded-3xl p-5 border border-floral-rose/30 shadow-delicate flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-floral-dusty mr-1">Status:</span>
            {['All', ...STATUSES].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`text-xs px-3.5 py-1.5 rounded-full transition-all font-medium ${
                  statusFilter === st
                    ? 'bg-gradient-to-r from-floral-berry to-floral-dusty text-white shadow-soft ring-2 ring-floral-rose/50'
                    : 'bg-floral-petal/35 hover:bg-floral-petal text-floral-text border border-floral-rose/30'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-floral-text/45 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search dreams..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
              />
            </div>
          </div>
        </div>

        {/* Botanical Divider */}
        <FloralDivider text="Celebrate the moments that blossom." />

        {/* Pinterest-Style Masonry Vision Board */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-floral-berry" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-floral-rose/30 text-center space-y-4 max-w-md mx-auto my-6 shadow-delicate">
            <FlowerIcon className="w-12 h-12 text-floral-dusty/60 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-floral-text">No dream pins found</h3>
            <p className="text-xs text-floral-text/75">
              Pin your first dream travel destination, milestone experience, or life goal.
            </p>
            <button
              onClick={openAddModal}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs font-semibold shadow-soft"
            >
              Pin a Dream Item
            </button>
          </div>
        ) : (
          <div className="columns-2 sm:columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {/* First Interactive Pin: "Add a Dream" */}
            <div
              onClick={openAddModal}
              className="break-inside-avoid group cursor-pointer rounded-3xl border-2 border-dashed border-floral-rose/50 hover:border-floral-berry bg-floral-petal/30 hover:bg-floral-petal/60 p-5 sm:p-8 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[240px] sm:min-h-[280px] shadow-delicate hover:shadow-soft"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border border-floral-rose/40 text-floral-berry flex items-center justify-center shadow-delicate group-hover:scale-110 transition-transform mb-3">
                <FlowerIcon className="w-6 h-6 sm:w-7 sm:h-7 text-floral-berry" />
              </div>
              <h3 className="font-serif font-bold text-floral-text text-sm sm:text-base">Pin a New Dream</h3>
              <p className="text-[11px] sm:text-xs text-floral-text/70 mt-1 max-w-[180px]">
                Capture a destination, experience, or milestone ♡
              </p>
            </div>

            {/* Dream Pins */}
            {filteredItems.map((item, index) => {
              const aspectClass = ASPECT_STYLES[index % ASPECT_STYLES.length];

              return (
                <div
                  key={item.id}
                  className="break-inside-avoid group relative bg-white rounded-3xl overflow-hidden border border-floral-rose/30 shadow-delicate hover:shadow-soft-lg transition-all duration-300 flex flex-col"
                >
                  {/* Photo Pin Container */}
                  <div className={`relative w-full ${aspectClass} overflow-hidden bg-floral-petal/15`}>
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-floral-dusty/60 p-4 text-center">
                        <FlowerIcon className="w-10 h-10 mb-1 text-floral-dusty/40" />
                        <span className="text-xs font-serif font-medium text-floral-text">{item.title}</span>
                      </div>
                    )}

                    {/* Gradient Overlay on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                      <span className="text-[10px] font-semibold uppercase px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-floral-text shadow-delicate border border-floral-rose/25">
                        {item.category}
                      </span>

                      <span
                        className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-delicate backdrop-blur-md ${
                          item.status === 'Completed'
                            ? 'bg-floral-sage text-emerald-800 border border-floral-botanical/40'
                            : item.status === 'In progress'
                            ? 'bg-gradient-to-r from-floral-berry to-floral-dusty text-white'
                            : item.status === 'Planning'
                            ? 'bg-floral-butter text-amber-900 border border-amber-300'
                            : 'bg-floral-lavender text-purple-900 border border-floral-lilac/40'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    {/* Floating Hover Controls (Edit, Delete, External Link) */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                      {item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-full bg-white/90 text-floral-text hover:bg-white shadow-delicate transition-all"
                          title="Open Link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 rounded-full bg-white/90 text-floral-text hover:bg-white shadow-delicate transition-all"
                        title="Edit Dream"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-floral-dusty" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-2 rounded-full bg-white/90 text-floral-text/70 hover:text-red-600 hover:bg-white shadow-delicate transition-all"
                        title="Delete Dream"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Pin Description / Typography */}
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <h3 className="font-serif text-base sm:text-lg font-bold text-floral-text line-clamp-2 leading-snug">
                        {item.title}
                      </h3>

                      {item.description && (
                        <p className="text-xs text-floral-text/75 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      {item.estimated_cost && (
                        <p className="text-xs font-semibold text-floral-berry pt-1">
                          Est. {item.currency || 'USD'} {Number(item.estimated_cost).toLocaleString()}
                        </p>
                      )}
                    </div>

                    {/* Mobile visible action footer */}
                    <div className="pt-2 sm:hidden flex items-center justify-end gap-2 border-t border-floral-rose/20">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-2 rounded-xl border border-floral-rose/25 text-xs font-semibold text-floral-text flex items-center gap-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-2 rounded-xl border border-floral-rose/25 text-xs font-semibold text-red-600 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink-950/40 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-soft-xl border border-floral-rose/30 relative my-6 max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-floral-text/50 hover:text-floral-text hover:bg-floral-petal/30"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 mb-6">
              <span className="text-xs uppercase tracking-widest text-floral-dusty font-semibold flex items-center gap-1.5">
                <FlowerIcon className="w-4 h-4 text-floral-dusty" />
                <span>Life Vision Pin</span>
              </span>
              <h3 className="font-serif text-2xl font-bold text-floral-text">
                {editingItem ? 'Edit Dream' : 'Add to Bucket List ♡'}
              </h3>
            </div>

            {formError && (
              <div className="p-3 mb-4 text-xs bg-red-50 border border-red-200 text-red-800 rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-floral-text">Title / Goal</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hot air balloon ride over Cappadocia"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-sm focus:border-floral-rose outline-none text-floral-text"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-floral-text">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-floral-text">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-floral-text">Photo / Inspiration Image</label>
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <input
                    type="url"
                    placeholder="Paste image URL (https://...)"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="w-full sm:flex-1 px-3.5 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
                  />
                  <label className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-floral-petal/30 hover:bg-floral-petal text-floral-text border border-floral-rose/30 text-xs font-semibold cursor-pointer shadow-delicate flex items-center justify-center gap-1.5 transition-colors shrink-0">
                    {uploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-floral-berry" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-floral-dusty" />
                    )}
                    <span>{uploadingPhoto ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      disabled={uploadingPhoto}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-floral-text">Estimated Cost</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="350"
                    value={formData.estimated_cost}
                    onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-floral-text">Currency</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="AUD">AUD ($)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-floral-text">Description / Details</label>
                <textarea
                  rows={2}
                  placeholder="Notes, travel companions, time of year..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-floral-text">External Web Link</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-floral-rose/25 bg-floral-ivory/60 text-xs focus:border-floral-rose outline-none text-floral-text"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-floral-rose/20">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-floral-rose/30 text-floral-text/75 text-xs font-semibold hover:bg-floral-petal/30"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-floral-berry via-[#A12B56] to-floral-dusty hover:from-floral-dusty hover:to-floral-berry text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg flex items-center gap-1.5 disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Dream Pin ♡</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
