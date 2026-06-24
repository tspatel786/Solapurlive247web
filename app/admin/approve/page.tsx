'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import { AuthGate } from '@/components/AuthGate';
import { supabase } from '@/lib/supabaseClient';
import { normalizeNewsFromDb } from '@/lib/normalizers';

interface NewsArticle {
  id: string;
  title_mr: string;
  title_en?: string;
  excerpt_mr?: string;
  status: string;
  author_id: string;
  created_at: string;
  is_breaking: boolean;
}

export default function ApproveNewsPage() {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPendingNews();
  }, []);

  async function loadPendingNews() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('status', 'Pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNews((data || []).map(normalizeNewsFromDb));
    } catch (err) {
      console.error('Error loading news:', err);
    } finally {
      setLoading(false);
    }
  }

  async function approveNews(id: string) {
    try {
      const { error } = await supabase
        .from('news')
        .update({
          status: 'Published',
          published_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      loadPendingNews();
      alert('बातम्या मंजूर केली गेली आणि प्रकाशित केली गेली');
    } catch (err) {
      console.error('Error approving news:', err);
      alert('त्रुटी आली');
    }
  }

  async function rejectNews(id: string) {
    try {
      const { error } = await supabase
        .from('news')
        .update({ status: 'Draft' })
        .eq('id', id);

      if (error) throw error;
      loadPendingNews();
      alert('बातम्या ड्राफ्टमध्ये परत केली गेली');
    } catch (err) {
      console.error('Error rejecting news:', err);
    }
  }

  return (
    <AuthGate requiredRole="ADMIN">
      <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              बातम्या मंजूरी
            </h1>
            <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
              रिपोर्टरांच्या ड्राफ्ट बातम्या तपासा, मंजूर करा किंवा नाकारा.
            </p>
          </section>

          {loading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
              <p className="text-lg text-slate-700 dark:text-slate-200">लोड होत आहे...</p>
            </div>
          ) : news.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
              <p className="text-lg text-slate-700 dark:text-slate-200">
                कोणतीही पेंडिंग बातम्या नाही 🎉
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {news.map((article) => (
                <div
                  key={article.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-semibold text-slate-950 dark:text-white flex-1">
                          {article.title_mr}
                        </h3>
                        {article.is_breaking && (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700 dark:bg-red-900/20 dark:text-red-400">
                            ⚡ BREAKING
                          </span>
                        )}
                      </div>
                      {article.title_en && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                          {article.title_en}
                        </p>
                      )}
                      {article.excerpt_mr && (
                        <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
                          {article.excerpt_mr}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(article.created_at).toLocaleDateString('mr-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => approveNews(article.id)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-200 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40"
                        >
                          <CheckCircle className="h-4 w-4" />
                          मंजूर करा
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectNews(article.id)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40"
                        >
                          <XCircle className="h-4 w-4" />
                          नाकारा
                        </button>
                      </div>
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
