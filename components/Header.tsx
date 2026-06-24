"use client";

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import FcmSubscriber from './FcmSubscriber';

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-full bg-brand-600 p-1">
            <rect width="24" height="24" rx="6" fill="currentColor" />
            <path d="M6 12h12M6 8h12M6 16h12" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div>
            <div className="text-lg font-semibold text-slate-900 dark:text-white">Solapur News</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">सोलापूर जिल्ह्याची स्थानिक आणि झटपट बातमी</div>
          </div>
        </Link>

        <div className="md:hidden">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-2 text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <nav className="flex items-center gap-4">
            <Link href="/news" className="text-sm text-slate-600 hover:text-brand-600 dark:text-slate-300">बातम्या</Link>
            <Link href="/reporter" className="text-sm text-slate-600 hover:text-brand-600 dark:text-slate-300">रिपोर्टर</Link>
            <Link href="/citizen" className="text-sm text-slate-600 hover:text-brand-600 dark:text-slate-300">नागरिक</Link>
          </nav>
          <FcmSubscriber />
          <Link href="/login" className="rounded-full bg-brand-600 px-4 py-2 text-sm text-white shadow-sm">लॉगिन</Link>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 flex flex-col gap-3">
            <Link href="/news" className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200">बातम्या</Link>
            <Link href="/reporter" className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200">रिपोर्टर</Link>
            <Link href="/citizen" className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200">नागरिक</Link>
            <Link href="/login" className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-brand-600 px-4 py-2 text-sm text-white">लॉगिन</Link>
          </div>
        </div>
      )}
    </header>
  );
}
