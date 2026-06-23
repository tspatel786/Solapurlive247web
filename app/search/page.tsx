import { Suspense } from 'react';
import SearchClient from './SearchClient';

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
          <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <p className="text-lg text-slate-700 dark:text-slate-200">लोड करत आहे...</p>
          </div>
        </div>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
