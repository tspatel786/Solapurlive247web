/**
 * StatsCard Component - Dashboard statistics widget
 */
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon: LucideIcon;
  iconColor?: string;
  darkMode?: boolean;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  label, value, subValue, icon: Icon, iconColor = 'text-red-500', darkMode = false
}) => (
  <div className={`p-4 rounded-xl border hover:shadow-md transition-shadow ${darkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100 shadow-sm'}`}>
    <div className="flex justify-between items-center text-xs text-neutral-400">
      <span className="font-medium">{label}</span>
      <Icon size={15} className={iconColor} />
    </div>
    <div className="mt-2.5 flex items-baseline gap-2">
      <span className="text-2xl font-bold font-mono">{typeof value === 'number' ? value.toLocaleString('mr-IN') : value}</span>
      {subValue && <span className="text-[10px] text-neutral-400 font-medium">{subValue}</span>}
    </div>
  </div>
);
