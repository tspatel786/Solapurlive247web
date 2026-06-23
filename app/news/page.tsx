import Link from 'next/link';

const newsItems = [
  { slug: 'pandharpur-ashadhi-ekadashi-vitthal-temple-decorations', title: 'पंढरपूर आषाढी एकादशी तयारी पूर्ण', summary: 'पंढरपूर येथे सुरक्षात्मक व धार्मिक तयारी उत्तम.' },
  { slug: 'solapur-siddheshwar-sugar-factory-bonus-announce', title: 'सिद्धेश्वर साखर कारखाना बोनस जाहीर', summary: 'शेतकऱ्यांसाठी बोनस आणि गळीत हंगामात उच्च कामगिरी.' },
];

export default function NewsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl space-y-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white">सर्व बातम्या</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">तुमच्या आवडत्या श्रेणीतील आणि तालुक्यातील सर्व मुख्य बातम्या येथे वाचा.</p>
          <div className="mt-8 space-y-4">
                {newsItems.map((item) => (
                  <Link key={item.slug} href={`/news/${item.slug}` as any} className="block rounded-3xl border border-slate-200 p-6 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-slate-800">
                <h2 className="text-xl font-semibold text-slate-950 dark:text-white">{item.title}</h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">{item.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
