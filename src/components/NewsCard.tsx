/**
 * NewsCard Component - Reusable news article card
 */
import React from 'react';
import { MapPin, Eye, MessageCircle } from 'lucide-react';
import { NewsArticle, NEWS_CATEGORIES, SOLAPUR_TALUKAS } from '../types';

interface NewsCardProps {
  article: NewsArticle;
  onOpen: (article: NewsArticle) => void;
  darkMode?: boolean;
  variant?: 'grid' | 'list' | 'featured';
}

export const NewsCard: React.FC<NewsCardProps> = ({ article: n, onOpen, darkMode = false, variant = 'grid' }) => {
  const category = NEWS_CATEGORIES.find(c => c.id === n.category);
  const taluka = SOLAPUR_TALUKAS.find(t => t.id === n.taluka);

  if (variant === 'list') {
    return (
      <div
        className={`flex gap-3 p-3 rounded-lg cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${darkMode ? '' : ''}`}
        onClick={() => onOpen(n)}
      >
        <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-neutral-200">
          <img src={n.featuredImage} alt={n.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-xs line-clamp-2 leading-snug hover:text-red-600 transition-colors">{n.title}</h4>
          <div className="flex items-center gap-2 mt-1 text-[10px] text-neutral-400">
            <span>{taluka?.nameMr}</span>
            <span>•</span>
            <span className="flex items-center gap-0.5"><Eye size={9} /> {n.viewsCount}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      className={`rounded-xl border transition-all overflow-hidden flex flex-col hover:shadow-lg duration-300 cursor-pointer
        ${n.isBreaking
          ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20'
          : darkMode
          ? 'border-neutral-800 bg-neutral-900'
          : 'border-gray-200 bg-white shadow-sm'
        }`}
      onClick={() => onOpen(n)}
    >
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden bg-neutral-100">
        <img
          src={n.featuredImage}
          alt={n.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <span className="bg-black/75 backdrop-blur-sm text-amber-400 text-[9px] font-bold px-2 py-0.5 rounded">
            {category?.nameMr.split(' ')[0]}
          </span>
          {n.isBreaking && (
            <span className="bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded animate-pulse">
              ब्रेकिंग
            </span>
          )}
        </div>
        <span className="absolute bottom-2 right-2 bg-blue-900/90 text-white text-[9px] font-semibold px-2 py-0.5 rounded flex items-center gap-0.5">
          <MapPin size={9} /> {taluka?.nameMr}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col gap-2">
        <h3 className="font-black text-sm leading-snug line-clamp-2 hover:text-red-600 dark:hover:text-red-400 transition-colors">
          {n.title}
        </h3>
        <p className="text-xs text-gray-600 dark:text-neutral-400 line-clamp-2">
          {n.shortDescription}
        </p>

        <div className="flex items-center justify-between border-t border-gray-100 dark:border-neutral-800 pt-2 mt-auto text-[10px] text-gray-400 font-mono">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-0.5"><Eye size={10} /> {n.viewsCount}</span>
            {n.comments && n.comments.length > 0 && (
              <span className="flex items-center gap-0.5 text-red-500">
                <MessageCircle size={10} /> {n.comments.length}
              </span>
            )}
          </div>
          <span>{new Date(n.publishDate).toLocaleDateString('mr-IN')}</span>
        </div>
      </div>
    </article>
  );
};
