import Link from 'next/link';
import Image from 'next/image';
import { NEWS_CATEGORIES, SOLAPUR_TALUKAS } from '@/types';
import { SearchBar } from '@/components/SearchBar';

const featuredNews = [
  {
    title: 'आषाढी एकादशी तयारी पूर्ण; विठ्ठल मंदिर रोशन',
    description: 'पंढरपूर येथे लाखो भाविकांच्या आगमनाची तयारी व सुरक्षात्मक उपाययोजना सुरू.',
    href: '/news/pandharpur-ashadhi-ekadashi-vitthal-temple-decorations' as const,
  },
  {
    title: 'सिद्धेश्वर साखर कारखाना बोनस जाहीर',
    description: 'सोलापूरमधील ऊस उत्पादकांसाठी विशेष अतिरिक्त बोनस.',
    href: '/news/solapur-siddheshwar-sugar-factory-bonus-announce' as const,
  },
] as const;

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-6xl">
        <header className="mb-10 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-card backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/90">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Solapur News</p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                सोलापुरचा जलद मराठी न्यूज पोर्टल
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
                Breaking News, राज्य-शहर बातम्या, खेळ, कृषी, शिक्षण व ताज्या घटनांची सखोल कव्हरेज.
              </p>
            </div>
            <div className="relative overflow-hidden rounded-3xl bg-brand-600 p-6 text-white shadow-xl sm:p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.22),_transparent_55%)]" />
              <div className="relative">
                <p className="text-sm uppercase tracking-[0.3em]">Highlights</p>
                <h2 className="mt-6 text-3xl font-semibold">Breaking NewsTicker</h2>
                <p className="mt-4 text-sm leading-6 text-brand-100/90">
                  ताज्या अखेरच्या बातम्या त्वरित प्राप्त करा आणि ऑनलाईन किंवा ऑफलाइन दोन्हीकडे वाचा.
                </p>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_280px]">
          <div className="space-y-6">
            <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">Featured</p>
                  <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">आजचे मुख्य मुद्दे</h2>
                </div>
                <Link href="/news" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                  सर्व बातम्या पहा
                </Link>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {featuredNews.map((item) => (
                  <Link key={item.href} href={item.href} className="group overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-brand-500 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-900">
                    <h3 className="text-xl font-semibold text-slate-950 transition group-hover:text-brand-600 dark:text-white">{item.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
                  </Link>
                ))}
              </div>
            </article>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">Explore</p>
                  <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">वर्गवारीनिहाय बातम्या</h2>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {NEWS_CATEGORIES.map((category) => (
                  <Link key={category.id} href={`/category/${category.id}`} className="rounded-2xl border border-slate-200 px-4 py-4 text-sm font-medium text-slate-800 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800">
                    <span className="block text-base font-semibold text-slate-950 dark:text-white">{category.nameMr}</span>
                    <span className="mt-1 block text-slate-500 dark:text-slate-400">{category.nameEn}</span>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">तालुका</h2>
              <div className="mt-5 grid gap-3">
                {SOLAPUR_TALUKAS.map((taluka) => (
                  <Link key={taluka.id} href={`/taluka/${taluka.id}`} className="block rounded-2xl border border-slate-200 px-4 py-4 text-sm font-medium text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800">
                    <div>{taluka.nameMr}</div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{taluka.nameEn}</div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">सर्वात लोकप्रिय जाहिराती</h2>
              <div className="mt-6 space-y-4">
                <Link href="/" className="group block overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-brand-500 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-900">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">HOME_TOP slot</p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">आजच्या घरी तयार जाहिराती दररोज वाढवित आहेत.</p>
                </Link>
                <Link href="/" className="group block overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:border-brand-500 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-slate-900">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">SIDEBAR slot</p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">सोलापुरमधील प्रभावी ब्रँड्सना उत्कृष्ट स्थान.</p>
                </Link>
              </div>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}
