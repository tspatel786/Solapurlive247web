import { supabase, hasSupabaseConfig } from './supabaseClient';
import { NewsArticle, Advertisement, CitizenReport, AuditLog, EPaper } from './types';

export const supabaseService = {
  // 1. NEWS ARTICLES
  async getNews(): Promise<NewsArticle[] | null> {
    if (!hasSupabaseConfig) return null;
    try {
      const { data, error } = await supabase
        .from('news')
        .select(`
          id, title, slug, short_description, full_content, featured_image, additional_images, video_url,
          category, taluka, tags, is_breaking, is_featured, is_trending, publish_date, status, author_id,
          views_count, shares_count, likes_count, seo_title, seo_description, meta_keywords
        `)
        .order('publish_date', { ascending: false });

      if (error) throw error;
      if (!data) return [];

      // Convert snake_case from DB to camelCase for App
      return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        shortDescription: item.short_description,
        fullContent: item.full_content,
        featuredImage: item.featured_image,
        additionalImages: item.additional_images || [],
        videoUrl: item.video_url || '',
        category: item.category,
        taluka: item.taluka,
        tags: item.tags || [],
        isBreaking: item.is_breaking,
        isFeatured: item.is_featured,
        isTrending: item.is_trending,
        publishDate: item.publish_date,
        status: item.status,
        authorId: item.author_id,
        authorName: item.author_role === 'REPORTER' ? 'बाळासाहेब शिंदे' : 'मुख्य संपादक', // mapped values
        authorRole: 'SUPER_ADMIN',
        viewsCount: item.views_count || 0,
        sharesCount: item.shares_count || 0,
        likesCount: item.likes_count || 0,
        seoTitle: item.seo_title,
        seoDescription: item.seo_description
      })) as NewsArticle[];
    } catch (err) {
      console.warn('Failed to load news from Supabase, falling back description:', err);
      return null;
    }
  },

  async insertNews(art: NewsArticle): Promise<boolean> {
    if (!hasSupabaseConfig) return false;
    try {
      const { error } = await supabase.from('news').insert({
        id: art.id.startsWith('n_') ? undefined : art.id, // Generate real uuid if fallback prefix is used
        title: art.title,
        slug: art.slug,
        short_description: art.shortDescription,
        full_content: art.fullContent,
        featured_image: art.featuredImage,
        additional_images: art.additionalImages || [],
        video_url: art.videoUrl || null,
        category: art.category,
        taluka: art.taluka,
        tags: art.tags,
        is_breaking: art.isBreaking,
        is_featured: art.isFeatured,
        is_trending: art.isTrending,
        publish_date: art.publishDate,
        status: art.status,
        author_id: '00000000-0000-0000-0000-000000000000', // anonymous seed profile uuid
        views_count: art.viewsCount,
        shares_count: art.sharesCount,
        likes_count: art.likesCount,
        seo_title: art.seoTitle,
        seo_description: art.seoDescription
      });

      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Supabase write error on insertNews:', err);
      return false;
    }
  },

  // 2. ADVERTISEMENTS
  async getAds(): Promise<Advertisement[] | null> {
    if (!hasSupabaseConfig) return null;
    try {
      const { data, error } = await supabase
        .from('advertisements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!data) return [];

      return data.map((item: any) => ({
        id: item.id,
        advertiserName: item.advertiser_name,
        businessName: item.business_name,
        mobileNumber: item.mobile_number,
        bannerImage: item.banner_image,
        redirectUrl: item.redirect_url,
        amount: Number(item.amount),
        paidAmount: Number(item.paid_amount),
        pendingAmount: Number(item.amount) - Number(item.paid_amount),
        startDate: item.start_date,
        endDate: item.end_date,
        slot: item.slot,
        status: item.status,
        impressions: item.impressions || 1,
        clicks: item.clicks || 0
      })) as Advertisement[];
    } catch (err) {
      console.warn('Failed to load ads from Supabase, falling back:', err);
      return null;
    }
  },

  async insertAd(ad: Advertisement): Promise<boolean> {
    if (!hasSupabaseConfig) return false;
    try {
      const { error } = await supabase.from('advertisements').insert({
        id: ad.id.startsWith('ad_') ? undefined : ad.id,
        advertiser_name: ad.advertiserName,
        business_name: ad.businessName,
        mobile_number: ad.mobileNumber,
        banner_image: ad.bannerImage,
        redirect_url: ad.redirectUrl,
        amount: ad.amount,
        paid_amount: ad.paidAmount,
        start_date: ad.startDate,
        end_date: ad.endDate,
        slot: ad.slot,
        status: ad.status,
        impressions: ad.impressions,
        clicks: ad.clicks
      });
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Supabase ad insert error:', err);
      return false;
    }
  },

  // 3. CITIZEN REPORTS
  async getCitizenReports(): Promise<CitizenReport[] | null> {
    if (!hasSupabaseConfig) return null;
    try {
      const { data, error } = await supabase
        .from('citizen_reports')
        .select('*')
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      if (!data) return [];

      return data.map((item: any) => ({
        id: item.id,
        reporterName: item.reporter_name,
        mobileNumber: item.mobile_number,
        newsTitle: item.news_title,
        description: item.description,
        images: item.images || [],
        videoUrl: item.video_url || '',
        status: item.status,
        submittedAt: item.submitted_at
      })) as CitizenReport[];
    } catch (err) {
      console.warn('Failed to load citizen reports:', err);
      return null;
    }
  },

  async insertCitizenReport(cr: CitizenReport): Promise<boolean> {
    if (!hasSupabaseConfig) return false;
    try {
      const { error } = await supabase.from('citizen_reports').insert({
        id: cr.id.startsWith('cr_') ? undefined : cr.id,
        reporter_name: cr.reporterName,
        mobile_number: cr.mobileNumber,
        news_title: cr.newsTitle,
        description: cr.description,
        images: cr.images || [],
        video_url: cr.videoUrl || null,
        status: cr.status,
        submitted_at: cr.submittedAt || new Date().toISOString()
      });
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Supabase citizen report insert error:', err);
      return false;
    }
  },

  // 4. AUDIT LOGS
  async getAuditLogs(): Promise<AuditLog[] | null> {
    if (!hasSupabaseConfig) return null;
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('timestamp', { ascending: false });

      if (error) throw error;
      if (!data) return [];

      return data.map((item: any) => ({
        id: item.id,
        userRole: item.user_role,
        action: item.action,
        ipAddress: item.ip_address,
        timestamp: item.timestamp,
        details: item.details
      })) as AuditLog[];
    } catch (err) {
      console.warn('Failed to retrieve audit logs:', err);
      return null;
    }
  },

  async insertAuditLog(log: AuditLog): Promise<boolean> {
    if (!hasSupabaseConfig) return false;
    try {
      const { error } = await supabase.from('audit_logs').insert({
        user_name: 'Solapur News Panel',
        user_role: log.userRole,
        action: log.action,
        ip_address: log.ipAddress,
        timestamp: log.timestamp,
        details: log.details
      });
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Failed to log audit details to database:', err);
      return false;
    }
  }
};
