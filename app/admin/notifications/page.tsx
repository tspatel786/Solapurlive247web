'use client';

import { FormEvent, useState } from 'react';
import { AuthGate } from '@/components/AuthGate';
import { NEWS_CATEGORIES, SOLAPUR_TALUKAS } from '@/types';

const targets = [
  { label: 'All users', value: 'all' },
  ...NEWS_CATEGORIES.map((category) => ({ label: `Category: ${category.nameMr}`, value: `category:${category.id}` })),
  ...SOLAPUR_TALUKAS.map((taluka) => ({ label: `Taluka: ${taluka.nameMr}`, value: `taluka:${taluka.id}` })),
] as const;

export default function AdminNotificationsPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [target, setTarget] = useState('all');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title || !body) {
      setMessage('कृपया शीर्षक आणि संदेश भरा.');
      setStatus('error');
      return;
    }

    try {
      setStatus('sending');
      setMessage('संदेश पाठवित आहे...');
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body, target }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || 'Notification send failed');
      }

      setStatus('sent');
      setMessage('पुश नोटिफिकेशन यशस्वीरित्या पाठवले गेले.');
      setTitle('');
      setBody('');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage('पुश नोटिफिकेशन पाठवण्यात अडचण आली.');
    }
  }

  return (
    <AuthGate requiredRole="ADMIN">
      <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-600">Push Notifications</p>
                <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 dark:text-white">ब्रेकिंग न्यूज पुश</h1>
                <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
                  सर्व्हिस वर्करद्वारे Web FCM पुश पाठवा. आधी वापरकर्त्यांनी उपरोक्त नोटिफिकेशन बटणावर क्लिक करुन Subscribe केलेले असावे.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white">Notification Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  placeholder="ब्रेकिंग न्यूज शीर्षक"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white">Notification Body</label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  rows={4}
                  placeholder="लहान संदेश, जसे की नवीन बातमी प्रकाशित झाली आहे."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white">Target Group</label>
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                >
                  {targets.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-2xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  {status === 'sending' ? 'पाठवत आहे...' : 'Send Push Notification'}
                </button>
                {message && (
                  <span className={`text-sm ${status === 'error' ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {message}
                  </span>
                )}
              </div>
            </form>
          </section>
        </div>
      </main>
    </AuthGate>
  );
}
