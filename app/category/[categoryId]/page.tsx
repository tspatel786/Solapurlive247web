import { NEWS_CATEGORIES } from '@/types';
import Link from 'next/link';

export default function CategoryPage({ params }: any) {
  const category = NEWS_CATEGORIES.find((item) => item.id === params.categoryId);
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl space-y-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white">{category?.nameMr ?? 'वर्ग'}</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">{category?.nameEn ?? 'Category'} मध्ये उपलब्ध बातम्या.</p>
          <Link href="/news" className="mt-6 inline-flex rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
            सर्व बातम्या पहा
          </Link>
        </section>
      </div>
    </main>
  );
}
