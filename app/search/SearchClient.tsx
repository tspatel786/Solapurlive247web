'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { normalizeNewsFromDb } from '@/lib/normalizers';

interface NewsResult {
  id: string;
  title_mr: string;
  title_en?: string;
  excerpt_mr?: string;
  slug: string;
  status: string;
}

export default function SearchClient() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const [results, setResults] = useState<NewsResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q.trim()) {
      setLoading(false);
      setResults([]);
      return;
    }

    async function searchNews() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('news')
          .select('id, title, title_en, short_description, slug, status, full_content')
          .eq('status', 'Published')
          .or(`title.ilike.%${q}%,title_en.ilike.%${q}%,full_content.ilike.%${q}%`)
          .limit(20);

        if (error) throw error;
        setResults((data || []).map(normalizeNewsFromDb));
      } catch (err) {
        console.error('Search error:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }

    searchNews();
  }, [q]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl space-y-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            <ArrowLeft className="h-4 w-4" />
            परत जा
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            शोध परिणाम
          </h1>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-300">
            "{q}" साठी {results.length} परिणाम मिळाले
          </p>
        </section>

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
            <p className="text-lg text-slate-700 dark:text-slate-200">शोधत आहे...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
            <p className="text-lg text-slate-700 dark:text-slate-200">
              "{q}" साठी कोणतीही बातम्या नाही
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="block rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:shadow-lg hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                <h3 className="text-xl font-semibold text-slate-950 transition hover:text-brand-600 dark:text-white">
                  {item.title_mr}
                </h3>
                {item.title_en && (
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.title_en}</p>
                )}
                {item.excerpt_mr && (
                  <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
                    {item.excerpt_mr}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
