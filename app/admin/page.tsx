'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Newspaper, Users, DollarSign, ShieldCheck, Bell, Trophy } from 'lucide-react';
import { DashboardCard } from '@/components/DashboardCard';
import { AuthGate } from '@/components/AuthGate';
import { supabaseService } from '@/lib/supabaseService';

type AdminRoute = '/admin' | '/admin/approve' | '/admin/users' | '/admin/ads' | '/admin/notifications';

interface SummaryState {
  users: number;
  news: number;
  revenue: number;
  pendingNews: number;
  citizenReports: number;
  featuredStories: number;
}

export default function AdminPage() {
  const [summary, setSummary] = useState<SummaryState>({
    users: 0,
    news: 0,
    revenue: 0,
    pendingNews: 0,
    citizenReports: 0,
    featuredStories: 0,
  });
  const [loading, setLoading] = useState(true);

  const adminActions = [
    { label: 'Approve News', href: '/admin/approve' as const, description: 'सर्व पेंडिंग बातम्या तपासा आणि मंजूर करा.' },
    { label: 'Manage Users', href: '/admin/users' as const, description: 'वापरकर्ते आणि त्यांची भूमिकाएं व्यवस्थापित करा.' },
    { label: 'Manage Ads', href: '/admin/ads' as const, description: 'जाहिरातीचे स्लॉट आणि रेव्हेन्यू तपासा.' },
    { label: 'Push Notifications', href: '/admin/notifications' as const, description: 'ब्रेकिंग न्यूज सर्वांना पाठवा.' },
  ] as const;

  useEffect(() => {
    async function loadSummary() {
      const data = await supabaseService.fetchAdminSummary();
      setSummary(data);
      setLoading(false);
    }
    loadSummary();
  }, []);

  return (
    <AuthGate requiredRole="ADMIN">
      <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-600">Super Admin Dashboard</p>
                <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 dark:text-white">Solapur News व्यवस्थापन</h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
                  उजवीकडे रिपोर्टर, जाहिरात आणि पोर्टल सेटिंग्जसाठी मुख्य कार्यप्रवेश. सर्व व्यवस्थापक कार्यपद्धती एका ठिकाणी.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Link href="/admin" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm font-semibold text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800">
                  मुख्य डॅशबोर्ड
                </Link>
                <Link href="/admin" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm font-semibold text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800">
                  बातमी व्यवस्थापन
                </Link>
                <Link href="/admin" className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm font-semibold text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800">
                  जाहिरात रिपोर्ट
                </Link>
              </div>
            </div>
          </section>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
            <p className="text-lg text-slate-700 dark:text-slate-200">Loading admin summary...</p>
          </div>
        ) : (
          <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                <DashboardCard
                  label="Users"
                  value={summary.users.toString()}
                  title="Total Reporters and Admins"
                  icon={<Users className="h-5 w-5" />}
                  accentClass="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300"
                />
                <DashboardCard
                  label="News"
                  value={summary.news.toString()}
                  title="Total Published Articles"
                  icon={<Newspaper className="h-5 w-5" />}
                  accentClass="bg-sky-100 text-sky-700 dark:bg-sky-900/20 dark:text-sky-300"
                />
                <DashboardCard
                  label="Revenue"
                  value={`₹ ${summary.revenue.toLocaleString()}`}
                  title="Total Advertisement Revenue"
                  icon={<DollarSign className="h-5 w-5" />}
                  accentClass="bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300"
                />
                <DashboardCard
                  label="Pending"
                  value={summary.pendingNews.toString()}
                  title="Pending News Reviews"
                  icon={<ShieldCheck className="h-5 w-5" />}
                  accentClass="bg-violet-100 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300"
                />
                <DashboardCard
                  label="Alerts"
                  value={summary.citizenReports.toString()}
                  title="Pending Citizen Reports"
                  icon={<Bell className="h-5 w-5" />}
                  accentClass="bg-rose-100 text-rose-700 dark:bg-rose-900/20 dark:text-rose-300"
                />
                <DashboardCard
                  label="Feature"
                  value={summary.featuredStories.toString()}
                  title="Featured Stories"
                  icon={<Trophy className="h-5 w-5" />}
                  accentClass="bg-lime-100 text-lime-700 dark:bg-lime-900/20 dark:text-lime-300"
                />
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-2xl font-semibold text-slate-950 dark:text-white">System Actions</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {adminActions.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href as any}
                      className="rounded-3xl border border-slate-200 bg-slate-50 p-5 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-800"
                    >
                      <p className="font-semibold text-slate-950 dark:text-white">{item.label}</p>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.description}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-2xl font-semibold text-slate-950 dark:text-white">Latest News Workflow</h2>
                <ol className="mt-6 space-y-4 text-sm text-slate-600 dark:text-slate-300">
                  <li className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                    <strong className="block font-semibold text-slate-900 dark:text-white">Draft submissions</strong>
                    Review new reporter drafts and assign to senior editors.
                  </li>
                  <li className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                    <strong className="block font-semibold text-slate-900 dark:text-white">Approval queue</strong>
                    Publish verified stories with SEO metadata and share links.
                  </li>
                  <li className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                    <strong className="block font-semibold text-slate-900 dark:text-white">Notification pipeline</strong>
                    Dispatch breaking news notifications via FCM to PWA users.
                  </li>
                </ol>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-2xl font-semibold text-slate-950 dark:text-white">Quick Status</h2>
                <div className="mt-6 grid gap-4">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">Admin Sessions</p>
                    <p className="mt-2 text-3xl font-semibold text-brand-600">18 active</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">Pending Payments</p>
                    <p className="mt-2 text-3xl font-semibold text-amber-600">₹ 1.2L</p>
                  </div>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-2xl font-semibold text-slate-950 dark:text-white">System Notes</h2>
                <ul className="mt-6 space-y-4 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  <li>रिपोर्टर रेकॉर्ड आणि आवास अधिकृतपणे जतन केले जातात.</li>
                  <li>ई-पेपर पीडीएफ फाइल्स Cloudflare R2 मध्ये स्टोर्ड केल्या जातील.</li>
                  <li>SEO व XML साइटमॅप डॅशबोर्ड पृष्ठांवर लवकरच जोडले जाईल.</li>
                </ul>
              </div>
            </aside>
          </section>
        )}
      </main>
    </AuthGate>
  );
}
