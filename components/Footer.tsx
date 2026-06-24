import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-12">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Solapur News</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">सोलापूर जिल्ह्याची त्वरित आणि स्थानिक बातमी.</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">साइट</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/news">बातम्या</Link></li>
              <li><Link href="/reporter">रिपोर्टर पोर्टल</Link></li>
              <li><Link href="/citizen">नागरिक पत्रकार</Link></li>
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Use</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">संपर्क</h4>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">ईमेल: info@solapurnews.example</p>
            <div className="mt-3 flex items-center gap-3">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-slate-600 hover:text-brand-600 dark:text-slate-400">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M22 5.92c-.64.28-1.32.46-2.04.54.74-.44 1.3-1.14 1.56-1.98-.7.42-1.46.74-2.28.9C18.9 4.6 17.94 4 16.84 4c-1.72 0-3.12 1.4-3.12 3.12 0 .24.02.48.08.7C10.06 8.7 7.06 7.1 5 4.64c-.26.44-.4.96-.4 1.5 0 1.04.52 1.96 1.3 2.5-.6-.02-1.16-.18-1.64-.46v.04c0 1.44 1.02 2.64 2.36 2.92-.24.06-.5.1-.76.1-.18 0-.36-.02-.52-.04.36 1.12 1.4 1.92 2.64 1.94C7.18 17.4 5.78 18 4.3 18c-.28 0-.54-.02-.8-.06C5 19.04 6.6 19.7 8.36 19.7c6.72 0 10.4-5.56 10.4-10.36v-.48c.72-.5 1.34-1.12 1.82-1.86-.66.32-1.36.54-2.08.58z"/></svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-slate-600 hover:text-brand-600 dark:text-slate-400">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M22 12a10 10 0 10-11.6 9.88v-6.99H8.9v-2.9h1.5V9.4c0-1.5.88-2.33 2.22-2.33.64 0 1.3.12 1.3.12v1.44h-.74c-.74 0-.97.46-.97.93v1.12h1.64l-.26 2.9h-1.38v6.99A10 10 0 0022 12"/></svg>
              </a>
              <a href="https://wa.me/" target="_blank" rel="noreferrer" className="text-slate-600 hover:text-brand-600 dark:text-slate-400">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M20.52 3.48A11.9 11.9 0 0012 .5C6.21.5 1.5 5.21 1.5 11c0 1.92.5 3.78 1.44 5.4L1 23l6.8-1.78A11.9 11.9 0 0022 12c0-1.94-.56-3.82-1.48-5.28zM12 20.5a8.5 8.5 0 01-4.5-1.24l-.32-.2-4.04 1.06 1.08-3.96-.21-.35A8.5 8.5 0 1112 20.5z"/></svg>
              </a>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">कॉपीराइट © {new Date().getFullYear()} Solapur News</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
