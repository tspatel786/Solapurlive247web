'use client';

import React from 'react';

interface DashboardCardProps {
  title: string;
  value: string;
  label: string;
  icon: React.ReactNode;
  accentClass: string;
}

export function DashboardCard({ title, value, label, icon, accentClass }: DashboardCardProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-brand-500 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">{label}</p>
          <h3 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">{value}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{title}</p>
        </div>
        <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${accentClass}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
