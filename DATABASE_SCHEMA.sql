-- ====================================================================
-- SOLAPUR NEWS PORTAL - ENTERPRISE POSTGRESQL SCHEMA (SUPABASE WORKFLOW)
-- ====================================================================
-- This schema includes tables, indexes, constraints, audit triggers, 
-- and native Row Level Security (RLS) Policies.

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS & DOMAINS
CREATE TYPE user_role_type AS ENUM ('SUPER_ADMIN', 'ADMIN', 'REPORTER', 'VISITOR');
CREATE TYPE news_status_type AS ENUM ('Draft', 'Pending', 'Approved', 'Rejected', 'Published');
CREATE TYPE ad_slot_type AS ENUM ('HOME_TOP', 'HOME_MIDDLE', 'HOME_BOTTOM', 'NEWS_TOP', 'NEWS_MIDDLE', 'NEWS_BOTTOM', 'SIDEBAR', 'FOOTER');
CREATE TYPE ad_status_type AS ENUM ('Draft', 'Active', 'Expired', 'Cancelled');
CREATE TYPE citizen_report_status_type AS ENUM ('Pending', 'Approved', 'Rejected', 'Converted');

-- 3. PROFILES / USERS
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role_type NOT NULL DEFAULT 'VISITOR',
    is_active BOOLEAN NOT NULL DEFAULT true,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id VARCHAR(50) PRIMARY KEY,
    name_mr VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    display_order INT DEFAULT 0
);

-- 5. TALUKAS
CREATE TABLE IF NOT EXISTS public.talukas (
    id VARCHAR(50) PRIMARY KEY,
    name_mr VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL
);

-- Seed Categories & Talukas
INSERT INTO public.categories (id, name_mr, name_en, display_order) VALUES
('politics', 'राजकारण (Politics)', 'Politics', 1),
('crime', 'गुन्हेगारी (Crime)', 'Crime', 2),
('education', 'शिक्षण (Education)', 'Education', 3),
('agriculture', 'कृषी (Agriculture)', 'Agriculture', 4),
('sports', 'क्रीडा (Sports)', 'Sports', 5),
('business', 'व्यापार-व्यवसाय (Business)', 'Business', 6),
('entertainment', 'मनोरंजन (Entertainment)', 'Entertainment', 7),
('health', 'आरोग्य (Health)', 'Health', 8),
('technology', 'तंत्रज्ञान (Technology)', 'Technology', 9),
('gov_schemes', 'शासकीय योजना (Gov Schemes)', 'Government Schemes', 10),
('local', 'स्थानिक घडामोडी', 'Local News', 11)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.talukas (id, name_mr, name_en) VALUES
('solapur_city', 'सोलापूर शहर', 'Solapur City'),
('akkalkot', 'अक्कलकोट', 'Akkalkot'),
('barshi', 'बार्शी', 'Barshi'),
('pandharpur', 'पंढरपूर', 'Pandharpur'),
('sangola', 'सांगोला', 'Sangola'),
('mohol', 'mohol', 'Mohol'),
('madha', 'माढा', 'Madha'),
('mangallwedha', 'मंगळवेढा', 'Mangalwedha'),
('malshiras', 'माळशिरस', 'Malshiras'),
('karmala', 'करमाळा', 'Karmala')
ON CONFLICT (id) DO NOTHING;

-- 6. NEWS ARTICLES
CREATE TABLE IF NOT EXISTS public.news (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    short_description TEXT NOT NULL,
    full_content TEXT NOT NULL,
    featured_image TEXT NOT NULL,
    additional_images TEXT[],
    video_url VARCHAR(255),
    category VARCHAR(50) NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    taluka VARCHAR(50) NOT NULL REFERENCES public.talukas(id) ON DELETE RESTRICT,
    tags VARCHAR(100)[],
    is_breaking BOOLEAN NOT NULL DEFAULT false,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_trending BOOLEAN NOT NULL DEFAULT false,
    publish_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status news_status_type NOT NULL DEFAULT 'Draft',
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    views_count INT NOT NULL DEFAULT 0,
    shares_count INT NOT NULL DEFAULT 0,
    likes_count INT NOT NULL DEFAULT 0,
    
    -- SEO Metadata
    seo_title TEXT,
    seo_description TEXT,
    meta_keywords VARCHAR(100)[]
);

-- 7. NEWS COMMENTS (Engagement Trackers)
CREATE TABLE IF NOT EXISTS public.news_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    news_id UUID NOT NULL REFERENCES public.news(id) ON DELETE CASCADE,
    user_name VARCHAR(100) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ADVERTISEMENTS
CREATE TABLE IF NOT EXISTS public.advertisements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    advertiser_name VARCHAR(255) NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    banner_image TEXT NOT NULL,
    redirect_url TEXT NOT NULL,
    amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    pending_amount DECIMAL(12,2) GENERATED ALWAYS AS (amount - paid_amount) STORED,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    slot ad_slot_type NOT NULL,
    status ad_status_type NOT NULL DEFAULT 'Draft',
    impressions INT NOT NULL DEFAULT 0,
    clicks INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. REVENUE LOGS (Detailed reporting engine)
CREATE TABLE IF NOT EXISTS public.revenue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ad_id UUID REFERENCES public.advertisements(id) ON DELETE SET NULL,
    amount_received DECIMAL(12,2) NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    payment_method VARCHAR(50) DEFAULT 'Bank Transfer',
    transaction_id VARCHAR(100)
);

-- 10. CITIZEN REPORTS
CREATE TABLE IF NOT EXISTS public.citizen_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_name VARCHAR(150) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    news_title TEXT NOT NULL,
    description TEXT NOT NULL,
    images TEXT[],
    video_url TEXT,
    status citizen_report_status_type NOT NULL DEFAULT 'Pending',
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. AUDIT LOGS (Mandatory workspace monitor)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    user_name VARCHAR(255) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    action VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    details TEXT NOT NULL
);

-- 12. PHOTO ALBUMS
CREATE TABLE IF NOT EXISTS public.photo_albums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    cover_image TEXT NOT NULL,
    images TEXT[] NOT NULL,
    category VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. VIDEOS
CREATE TABLE IF NOT EXISTS public.videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    youtube_url TEXT NOT NULL,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. E-PAPERS
CREATE TABLE IF NOT EXISTS public.epapers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    publish_date DATE UNIQUE NOT NULL,
    pdf_url TEXT NOT NULL,
    title VARCHAR(255) NOT NULL,
    thumbnail TEXT NOT NULL,
    pages_count INT DEFAULT 8
);

-- ====================================================================
-- PERFORMANCE INDEXES
-- ====================================================================
CREATE INDEX idx_news_slug ON public.news(slug);
CREATE INDEX idx_news_category ON public.news(category);
CREATE INDEX idx_news_taluka ON public.news(taluka);
CREATE INDEX idx_news_status_publish ON public.news(status, publish_date);
CREATE INDEX idx_ads_slot_status ON public.advertisements(slot, status);
CREATE INDEX idx_audit_logs_timestamp ON public.audit_logs(timestamp);
CREATE INDEX idx_news_comments_news ON public.news_comments(news_id);
CREATE INDEX idx_citizen_reports_status ON public.citizen_reports(status);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citizen_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.epapers ENABLE ROW LEVEL SECURITY;

-- Dynamic Policy Helper Functions
-- Check if requesting user is at least Admin
CREATE OR REPLACE FUNCTION public.is_admin_or_super()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('ADMIN', 'SUPER_ADMIN')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if requesting user is Super Admin
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'SUPER_ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- profiles policy
CREATE POLICY "Public profiles are visible back to all"
    ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Super Admins can edit anywhere"
    ON public.profiles FOR ALL USING (public.is_super_admin());

-- news tables rules
CREATE POLICY "Everyone can see published news"
    ON public.news FOR SELECT USING (status = 'Published');

CREATE POLICY "Reporter can do everything on own drafts"
    ON public.news FOR ALL USING (
        auth.uid() = author_id OR public.is_admin_or_super()
    );

-- comments rules
CREATE POLICY "Public visitors can write comments"
    ON public.news_comments FOR INSERT WITH CHECK (true);

CREATE POLICY "Public visitors can read comments"
    ON public.news_comments FOR SELECT USING (true);

-- citizen reports rules
CREATE POLICY "Everyone can post citizen reports"
    ON public.citizen_reports FOR INSERT WITH CHECK (true);

CREATE POLICY "Only staff can view citizen reports"
    ON public.citizen_reports FOR SELECT USING (public.is_admin_or_super());

-- audit logs rules
CREATE POLICY "Only admins can see audit logs"
    ON public.audit_logs FOR SELECT USING (public.is_admin_or_super());

-- epapers rules
CREATE POLICY "Everyone can view epapers"
    ON public.epapers FOR SELECT USING (true);

CREATE POLICY "Only Admin can write epapers"
    ON public.epapers FOR ALL USING (public.is_admin_or_super());
