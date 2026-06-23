import { supabase, hasSupabaseConfig } from './supabaseClient';
import type { NewsArticle, Advertisement, CitizenReport, EPaper, AuditLog } from '@/types';

export const supabaseService = {
  async fetchNews() {
    if (!hasSupabaseConfig) return [] as NewsArticle[];
    const { data, error } = await supabase
      .from('news')
      .select('*')
      .order('publish_date', { ascending: false });

    if (error) {
      console.error('Supabase fetchNews failed', error);
      return [];
    }
    return (data ?? []) as NewsArticle[];
  },

  async fetchAdvertisements() {
    if (!hasSupabaseConfig) return [] as Advertisement[];
    const { data, error } = await supabase.from('advertisements').select('*');
    if (error) {
      console.error('Supabase fetchAdvertisements failed', error);
      return [];
    }
    return (data ?? []) as Advertisement[];
  },

  async fetchCitizenReports() {
    if (!hasSupabaseConfig) return [] as CitizenReport[];
    const { data, error } = await supabase.from('citizen_reports').select('*').order('submitted_at', { ascending: false });
    if (error) {
      console.error('Supabase fetchCitizenReports failed', error);
      return [];
    }
    return (data ?? []) as CitizenReport[];
  },

  async fetchEPapers() {
    if (!hasSupabaseConfig) return [] as EPaper[];
    const { data, error } = await supabase.from('epapers').select('*').order('publish_date', { ascending: false });
    if (error) {
      console.error('Supabase fetchEPapers failed', error);
      return [];
    }
    return (data ?? []) as EPaper[];
  },

  async fetchAdminSummary() {
    if (!hasSupabaseConfig) {
      return {
        users: 0,
        news: 0,
        revenue: 0,
        pendingNews: 0,
        citizenReports: 0,
        featuredStories: 0,
      };
    }

    const [usersResult, newsResult, pendingNewsResult, citizenResult, featuredResult, revenueResult] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('news').select('*', { count: 'exact', head: true }),
      supabase.from('news').select('*', { count: 'exact', head: true }).eq('status', 'Pending'),
      supabase.from('citizen_reports').select('*', { count: 'exact', head: true }).eq('status', 'Pending'),
      supabase.from('news').select('*', { count: 'exact', head: true }).eq('is_featured', true),
      supabase.from('revenue').select('amount_received'),
    ]);

    const revenueData = revenueResult.data ?? [];
    const revenueTotal = revenueData.reduce((sum: any, row: any) => sum + Number(row.amount_received || 0), 0);

    return {
      users: usersResult.count ?? 0,
      news: newsResult.count ?? 0,
      revenue: revenueTotal,
      pendingNews: pendingNewsResult.count ?? 0,
      citizenReports: citizenResult.count ?? 0,
      featuredStories: featuredResult.count ?? 0,
    };
  },

  async insertNews(article: Partial<NewsArticle> & { authorId: string }) {
    if (!hasSupabaseConfig) return false;
    const { error } = await supabase.from('news').insert({
      title: article.title,
      slug: article.slug,
      short_description: article.shortDescription,
      full_content: article.fullContent,
      featured_image: article.featuredImage,
      additional_images: article.additionalImages || [],
      video_url: article.videoUrl || null,
      category: article.category,
      taluka: article.taluka,
      tags: article.tags || [],
      is_breaking: article.isBreaking || false,
      is_featured: article.isFeatured || false,
      is_trending: article.isTrending || false,
      publish_date: article.publishDate || new Date().toISOString(),
      status: article.status || 'DRAFT',
      author_id: article.authorId,
      views_count: article.viewsCount || 0,
      shares_count: article.sharesCount || 0,
      likes_count: article.likesCount || 0,
      seo_title: article.seoTitle || article.title,
      seo_description: article.seoDescription || article.shortDescription,
      meta_keywords: article.metaKeywords || [],
    });
    if (error) {
      console.error('Supabase insertNews failed', error);
      return false;
    }
    return true;
  },

  async insertCitizenReport(report: CitizenReport) {
    if (!hasSupabaseConfig) return false;
    const { error } = await supabase.from('citizen_reports').insert({
      reporter_name: report.reporterName,
      mobile_number: report.mobileNumber,
      news_title: report.newsTitle,
      description: report.description,
      images: report.images || [],
      video_url: report.videoUrl || null,
      status: report.status || 'PENDING',
      submitted_at: report.submittedAt || new Date().toISOString(),
    });
    if (error) {
      console.error('Supabase insertCitizenReport failed', error);
      return false;
    }
    return true;
  },

  async insertAuditLog(log: AuditLog) {
    if (!hasSupabaseConfig) return false;
    const { error } = await supabase.from('audit_logs').insert(log);
    if (error) {
      console.error('Supabase insertAuditLog failed', error);
      return false;
    }
    return true;
  },
};
