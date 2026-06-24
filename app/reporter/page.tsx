'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Eye, Edit3, CheckCircle, AlertCircle } from 'lucide-react';
import { AuthGate } from '@/components/AuthGate';
import { supabase } from '@/lib/supabaseClient';
import { normalizeNewsFromDb, mapNewsToDbPayload } from '@/lib/normalizers';
import { NEWS_CATEGORIES, SOLAPUR_TALUKAS } from '@/types';

interface NewsItem {
  id: string;
  title_mr: string;
  title_en?: string;
  excerpt_mr?: string;
  excerpt_en?: string;
  content_mr?: string;
  content_en?: string;
  category_id?: string;
  taluka_id?: string;
  featured_image_url?: string;
  is_breaking?: boolean;
  slug: string;
  status: string;
  published_at?: string;
  created_at: string;
}

export default function ReporterPage() {
  const router = useRouter();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title_mr: '',
    title_en: '',
    excerpt_mr: '',
    excerpt_en: '',
    content_mr: '',
    content_en: '',
    category_id: '',
    taluka_id: '',
    featured_image_url: '',
    is_breaking: false,
  });

  useEffect(() => {
    loadReporterNews();
  }, []);

  async function loadReporterNews() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('author_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNews((data || []).map(normalizeNewsFromDb));
    } catch (err) {
      console.error('Error loading news:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveNews() {
    if (!formData.title_mr || !formData.content_mr) {
      alert('कृपया शीर्षक आणि सामग्री भरा');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const slug = formData.title_mr
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '');

      const payload = mapNewsToDbPayload(formData);

      if (editingId) {
        const { error } = await supabase
          .from('news')
          .update({
            ...payload,
            slug,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingId);

        if (error) throw error;
        setEditingId(null);
      } else {
        const { error } = await supabase.from('news').insert([
          {
            ...payload,
            slug,
            author_id: user.id,
            status: 'Draft',
          },
        ]);

        if (error) throw error;
      }

      setFormData({
        title_mr: '',
        title_en: '',
        excerpt_mr: '',
        excerpt_en: '',
        content_mr: '',
        content_en: '',
        category_id: '',
        taluka_id: '',
        featured_image_url: '',
        is_breaking: false,
      });

      setShowForm(false);
      loadReporterNews();
    } catch (err) {
      console.error('Error saving news:', err);
      alert('बातम्या जतन करण्यात त्रुटी आली');
    }
  }

  async function handleDeleteNews(id: string) {
    if (!confirm('हटवायचे आहे?')) return;

    try {
      const { error } = await supabase.from('news').delete().eq('id', id);

      if (error) throw error;
      loadReporterNews();
    } catch (err) {
      console.error('Error deleting news:', err);
    }
  }

  async function handleSubmitForReview(id: string) {
    try {
      const { error } = await supabase
        .from('news')
        .update({
          status: 'Pending',
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      loadReporterNews();
      alert('बातम्या पुनरावलोकनासाठी सबमिट केली गेली');
    } catch (err) {
      console.error('Error:', err);
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
      case 'PENDING_REVIEW':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200';
      case 'PUBLISHED':
        return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200';
      case 'ARCHIVED':
        return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
    }
  };

  return (
    <AuthGate requiredRole="REPORTER">
      <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Header */}
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-600">Reporter Portal</p>
                <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                  बातम्या प्रकाशन
                </h1>
                <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
                  नवीन बातम्या तयार करा, संपादित करा आणि प्रशासकांच्या मंजूरीसाठी सबमिट करा.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    title_mr: '',
                    title_en: '',
                    excerpt_mr: '',
                    excerpt_en: '',
                    content_mr: '',
                    content_en: '',
                    category_id: '',
                    taluka_id: '',
                    featured_image_url: '',
                    is_breaking: false,
                  });
                  setShowForm(!showForm);
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                <Plus className="h-5 w-5" />
                नवीन बातम्या
              </button>
            </div>
          </section>

          {/* Form */}
          {showForm && (
            <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
              <h2 className="mb-6 text-2xl font-semibold text-slate-950 dark:text-white">
                {editingId ? 'बातम्या संपादित करा' : 'नवीन बातम्या'}
              </h2>

              <div className="space-y-6">
                {/* Marathi Title */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    शीर्षक (मराठी) *
                  </label>
                  <input
                    type="text"
                    value={formData.title_mr}
                    onChange={(e) => setFormData({ ...formData, title_mr: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    placeholder="उदा. आषाढी एकादशी तयारी पूर्ण"
                  />
                </div>

                {/* English Title */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    Title (English)
                  </label>
                  <input
                    type="text"
                    value={formData.title_en}
                    onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    placeholder="e.g. Ashadhi Ekadashi Preparations Complete"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    अंश (मराठी)
                  </label>
                  <textarea
                    value={formData.excerpt_mr}
                    onChange={(e) => setFormData({ ...formData, excerpt_mr: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    rows={3}
                    placeholder="बातमीचा छोटा सारांश"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    Excerpt (English)
                  </label>
                  <textarea
                    value={formData.excerpt_en}
                    onChange={(e) => setFormData({ ...formData, excerpt_en: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    rows={3}
                    placeholder="Short summary of the news"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    Content (English)
                  </label>
                  <textarea
                    value={formData.content_en}
                    onChange={(e) => setFormData({ ...formData, content_en: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    rows={6}
                    placeholder="Write the article in English"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    वर्ग *
                  </label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">-- वर्ग निवडा --</option>
                    {NEWS_CATEGORIES.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.nameMr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Taluka */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    तालुका *
                  </label>
                  <select
                    value={formData.taluka_id}
                    onChange={(e) => setFormData({ ...formData, taluka_id: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">-- तालुका निवडा --</option>
                    {SOLAPUR_TALUKAS.map((taluka) => (
                      <option key={taluka.id} value={taluka.id}>
                        {taluka.nameMr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Content */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    सामग्री (मराठी) *
                  </label>
                  <textarea
                    value={formData.content_mr}
                    onChange={(e) => setFormData({ ...formData, content_mr: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    rows={8}
                    placeholder="बातमीचे मुख्य सामग्री येथे टाइप करा..."
                  />
                </div>

                {/* Is Breaking */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="breaking"
                    checked={formData.is_breaking}
                    onChange={(e) => setFormData({ ...formData, is_breaking: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <label htmlFor="breaking" className="text-sm font-medium text-slate-900 dark:text-white">
                    हे ब्रेकिंग न्यूज आहे?
                  </label>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleSaveNews}
                    className="rounded-2xl bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
                  >
                    {editingId ? 'अपडेट करा' : 'ड्राफ्ट म्हणून जतन करा'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-2xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    रद्द करा
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* News List */}
          {loading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
              <p className="text-lg text-slate-700 dark:text-slate-200">लोड होत आहे...</p>
            </div>
          ) : news.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
              <p className="text-lg text-slate-700 dark:text-slate-200">अद्याप कोणतीही बातम्या नाही</p>
            </div>
          ) : (
            <div className="space-y-4">
              {news.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                          {item.title_mr}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                            item.status
                          )}`}
                        >
                          {item.status === 'DRAFT' && 'ड्राफ्ट'}
                          {item.status === 'PENDING_REVIEW' && 'पेंडिंग'}
                          {item.status === 'PUBLISHED' && 'प्रकाशित'}
                          {item.status === 'ARCHIVED' && 'संग्रहीत'}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        {new Date(item.created_at).toLocaleDateString('mr-IN')}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      {item.status === 'DRAFT' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setShowForm(true);
                              setFormData({
                                title_mr: item.title_mr,
                                title_en: item.title_en || '',
                                excerpt_mr: item.excerpt_mr || '',
                                excerpt_en: item.excerpt_en || '',
                                content_mr: item.content_mr || '',
                                content_en: item.content_en || '',
                                category_id: item.category_id || '',
                                taluka_id: item.taluka_id || '',
                                featured_image_url: item.featured_image_url || '',
                                is_breaking: item.is_breaking ?? false,
                              });
                            }}
                            className="rounded-lg border border-brand-200 p-2 text-brand-600 transition hover:bg-brand-50 dark:border-brand-700 dark:hover:bg-brand-900/20"
                            title="संपादित करा"
                          >
                            <Edit3 className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSubmitForReview(item.id)}
                            className="rounded-lg bg-blue-100 p-2 text-blue-600 transition hover:bg-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40"
                            title="पुनरावलोकनासाठी सबमिट करा"
                          >
                            <CheckCircle className="h-5 w-5" />
                          </button>
                        </>
                      )}
                      {item.status === 'PENDING_REVIEW' && (
                        <div className="flex items-center gap-2 rounded-lg bg-yellow-100 px-3 py-2 dark:bg-yellow-900/20">
                          <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                          <span className="text-sm font-semibold text-yellow-600 dark:text-yellow-400">
                            पुनरावलोकन होत आहे
                          </span>
                        </div>
                      )}
                      {item.status === 'PUBLISHED' && (
                        <button
                          type="button"
                          onClick={() => router.push(`/news/${item.slug}`)}
                          className="rounded-lg bg-green-100 p-2 text-green-600 transition hover:bg-green-200 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40"
                          title="पहा"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteNews(item.id)}
                        className="rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40"
                        title="हटवा"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </AuthGate>
  );
}
