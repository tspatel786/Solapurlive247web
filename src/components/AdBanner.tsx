/**
 * AdBanner Component - Dynamic Advertisement Display
 * Renders ads based on slot position
 */
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Advertisement, AdSlot } from '../types';

interface AdBannerProps {
  ad: Advertisement;
  onAdClick: (ad: Advertisement) => void;
  variant?: 'horizontal' | 'square' | 'compact';
}

export const AdBanner: React.FC<AdBannerProps> = ({ ad, onAdClick, variant = 'horizontal' }) => {
  if (!ad || ad.status !== 'Active') return null;

  if (variant === 'compact') {
    return (
      <div
        onClick={() => onAdClick(ad)}
        className="group relative cursor-pointer overflow-hidden rounded-lg border border-amber-500/20 bg-neutral-900 px-4 py-3 flex items-center justify-between gap-3 hover:border-amber-500/40 transition-all"
        role="banner"
        aria-label={`जाहिरात: ${ad.businessName}`}
      >
        <div className="absolute top-1 right-1.5 bg-black/60 text-[7px] font-bold text-white/70 px-1 rounded uppercase tracking-widest">AD</div>
        <div>
          <p className="text-amber-400 font-semibold text-[9px] uppercase tracking-wider">प्रायोजित</p>
          <h5 className="text-white font-bold text-xs">{ad.businessName}</h5>
        </div>
        <span className="shrink-0 bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded flex items-center gap-1">
          पहा <ExternalLink size={10} />
        </span>
      </div>
    );
  }

  if (variant === 'square') {
    return (
      <div
        onClick={() => onAdClick(ad)}
        className="group relative cursor-pointer overflow-hidden rounded-xl bg-neutral-900 aspect-square"
        role="banner"
        aria-label={`जाहिरात: ${ad.businessName}`}
      >
        <div className="absolute top-1.5 right-1.5 z-10 bg-black/60 text-[7px] font-bold text-white/70 px-1.5 py-0.5 rounded uppercase tracking-wider">JAHIRAT</div>
        {ad.bannerImage && (
          <img
            src={ad.bannerImage}
            alt={ad.businessName}
            className="w-full h-full object-cover opacity-75 group-hover:opacity-90 group-hover:scale-105 transition-all duration-300"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-3">
          <h5 className="font-bold text-xs text-white">{ad.businessName}</h5>
          <p className="text-[10px] text-amber-400">{ad.mobileNumber}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onAdClick(ad)}
      className="group relative cursor-pointer overflow-hidden rounded-xl border border-amber-500/20 bg-neutral-900 py-5 shadow-sm hover:shadow-md transition-all"
      role="banner"
      aria-label={`जाहिरात: ${ad.businessName}`}
    >
      <div className="absolute top-1 right-2 bg-black/60 text-[8px] font-bold text-white px-1.5 rounded uppercase tracking-widest">JAHIRAT</div>
      <div className="max-w-2xl mx-auto flex items-center justify-between px-6 gap-4">
        <div>
          <span className="text-amber-400 font-semibold text-[10px] tracking-wider uppercase">प्रायोजित जाहिरात</span>
          <h4 className="text-white font-bold text-sm md:text-base leading-tight mt-0.5">{ad.businessName}</h4>
          <p className="text-neutral-400 text-xs hidden md:block">संपर्क: {ad.mobileNumber}</p>
        </div>
        <span className="shrink-0 bg-red-600 hover:bg-red-700 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors">
          अधिक माहिती <ExternalLink size={12} />
        </span>
      </div>
    </div>
  );
};
