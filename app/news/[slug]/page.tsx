import { Metadata } from 'next';
import Link from 'next/link';
import { SharePanel } from './SharePanel';

export function generateMetadata({ params }: any): Metadata {
  return {
    title: `बातमी | ${params.slug.replace(/-/g, ' ')} - Solapur News`,
    description: 'संपूर्ण बातमी तपशील आणि संबंधित बातम्या.',
  };
}

export default function NewsDetailPage({ params }: any) {
  const newsTitle = params.slug.replace(/-/g, ' ');

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">Breaking</span>
              <span>Updated आज</span>
            </div>
            <h1 className="text-4xl font-bold text-slate-950 dark:text-white">{newsTitle}</h1>
            <p className="text-lg leading-8 text-slate-600 dark:text-slate-300">ही बातमी सोलापुर जिल्ह्यातील स्थानिक स्रोतांवर आधारित आहे आणि पूर्णपणे मराठीमध्ये आहे.</p>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
            <article className="space-y-6">
              <div className="overflow-hidden rounded-3xl bg-slate-100 p-6 dark:bg-slate-800">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">संपादकीय</p>
                <p className="mt-4 text-base leading-7 text-slate-700 dark:text-slate-200">पूर्ण बातमीचे विस्तृत वर्णन आणि सिद्ध लेखन येथे प्रदर्शित केले जाईल. या जागी सर्व लेखन सामग्री चित्र, व्हिडिओ आणि अतिरिक्त संदर्भांसह पाठविली जाईल.</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-2xl font-semibold text-slate-950 dark:text-white">संबंधित बातम्या</h2>
                <div className="mt-5 space-y-4">
                  {[1, 2, 3].map((item) => (
                    <Link key={item} href="/news" className="block rounded-3xl border border-slate-200 p-4 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-slate-800">
                      <p className="font-semibold text-slate-950 dark:text-white">संबंधित बातमी शीर्षक {item}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">या बातमीशी जोडलेली इतर महत्त्वाची घटना.</p>
                    </Link>
                  ))}
                </div>
              </div>
            </article>

            <aside className="space-y-6">
              <SharePanel slug={params.slug} title={newsTitle} initialShares={24} />
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-xl font-semibold text-slate-950 dark:text-white">जनरेटेड Insights</h2>
                <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">AI-सह सहाय्यक पाठवे आणि संबंधित टॅग्स व माहिती इथे दिसेल.</p>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
