'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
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
  const [formError, setFormError] = useState('');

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
        setFormError(d.error || 'Failed to save bucket list item');
      }
    } catch (err) {
      setFormError('An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}" from your bucket list?`)) return;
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
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-cream-300">
          <div>
            <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold flex items-center gap-1.5 mb-1">
              <Compass className="w-4 h-4" />
              <span>Personal Aspirations</span>
            </span>
            <h1 className="font-serif text-3xl font-bold text-ink-950">My Bucket List</h1>
            <p className="text-sm text-taupe-600">
              Your private sanctuary for travels, adventures, skills, and goals.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Dream Item</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white rounded-3xl p-5 border border-cream-300 shadow-delicate flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-taupe-500 mr-1">Status:</span>
            {['All', ...STATUSES].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`text-xs px-3.5 py-1.5 rounded-full transition-all font-medium ${
                  statusFilter === st
                    ? 'bg-ink-900 text-white shadow-delicate'
                    : 'bg-cream-100 hover:bg-cream-200 text-taupe-700 border border-cream-300'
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
              className="px-3 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-taupe-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Bucket List Items Grid */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-coral-500" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-cream-300 text-center space-y-3 max-w-md mx-auto my-6">
            <Sparkles className="w-10 h-10 text-taupe-400 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-ink-950">No items found</h3>
            <p className="text-xs text-taupe-600">
              Add your first dream travel destination or personal experience.
            </p>
            <button
              onClick={openAddModal}
              className="px-5 py-2.5 rounded-full bg-coral-500 text-white text-xs font-semibold shadow-soft"
            >
              Add Bucket List Item
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-cream-300 overflow-hidden shadow-delicate hover:shadow-soft transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="h-48 relative bg-cream-100 overflow-hidden">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-taupe-400">
                        <Compass className="w-10 h-10 mb-1" />
                        <span className="text-xs font-medium">No photo</span>
                      </div>
                    )}

                    <div className="absolute top-3 left-3">
                      <span className="text-[10px] font-semibold uppercase px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-ink-900 shadow-delicate">
                        {item.category}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span
                        className={`text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-delicate ${
                          item.status === 'Completed'
                            ? 'bg-mint-600 text-white'
                            : item.status === 'In progress'
                            ? 'bg-coral-500 text-white'
                            : item.status === 'Planning'
                            ? 'bg-cream-200 text-ink-900 border border-cream-300'
                            : 'bg-white/90 backdrop-blur-sm text-taupe-700 border border-cream-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <h3 className="font-serif text-lg font-bold text-ink-950 line-clamp-2">
                      {item.title}
                    </h3>

                    {item.description && (
                      <p className="text-xs text-taupe-600 line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>
                    )}

                    {item.estimated_cost && (
                      <p className="text-xs font-bold text-ink-900 pt-1">
                        Est. {item.currency || 'USD'} {item.estimated_cost}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-2 border-t border-cream-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl border border-cream-300 hover:bg-cream-100 text-taupe-600 transition-colors"
                        title="Open external link"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-2 rounded-xl border border-cream-300 hover:bg-cream-100 text-taupe-600 hover:text-ink-900 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      className="p-2 rounded-xl border border-cream-300 hover:bg-coral-50 text-taupe-400 hover:text-coral-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink-950/40 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-soft-xl border border-cream-300 relative my-6 max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-taupe-400 hover:text-ink-900 hover:bg-cream-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 mb-6">
              <span className="text-xs uppercase tracking-widest text-coral-500 font-semibold">
                Bucket List Item
              </span>
              <h3 className="font-serif text-2xl font-bold text-ink-900">
                {editingItem ? 'Edit Dream' : 'Add to Bucket List ♡'}
              </h3>
            </div>

            {formError && (
              <div className="p-3 mb-4 text-xs bg-coral-50 border border-coral-200 text-coral-700 rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Title / Goal</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hot air balloon ride over Cappadocia"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50/50 text-sm focus:border-coral-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink-900">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink-900">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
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
                <label className="text-xs font-semibold text-ink-900">Photo Web Link (URL)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink-900">Estimated Cost</label>
                  <input
                    type="number"
                    placeholder="1200"
                    value={formData.estimated_cost}
                    onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink-900">Reference Link</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink-900">Description / Thoughts</label>
                <textarea
                  rows={3}
                  placeholder="Why this dream matters to you and notes on planning it..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-cream-300 bg-cream-50/50 text-xs focus:border-coral-400 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-cream-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2 rounded-full border border-cream-300 text-taupe-700 text-xs font-semibold hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-xs font-semibold shadow-soft"
                >
                  {saving ? 'Saving...' : 'Save Dream ♡'}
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
