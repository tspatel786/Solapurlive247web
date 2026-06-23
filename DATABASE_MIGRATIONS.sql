-- Solapur News Complete Database Schema & Migrations
-- Run these migrations in Supabase SQL Editor

-- ============================================================================
-- 1. PROFILES TABLE (User Management)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'CITIZEN' CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'REPORTER', 'CITIZEN')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'BANNED')),
  phone TEXT,
  bio TEXT,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 2. NEWS_CATEGORIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS news_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en TEXT NOT NULL UNIQUE,
  name_mr TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT,
  color TEXT,
  display_order INT DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 3. NEWS TABLE (Main Content)
-- ============================================================================
CREATE TABLE IF NOT EXISTS news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_mr TEXT NOT NULL,
  title_en TEXT,
  slug TEXT NOT NULL UNIQUE,
  content_mr TEXT NOT NULL,
  content_en TEXT,
  excerpt_mr TEXT,
  excerpt_en TEXT,
  
  -- Metadata
  category_id UUID NOT NULL REFERENCES news_categories(id),
  taluka_id TEXT,
  tags TEXT[],
  
  -- Media
  featured_image_url TEXT,
  featured_image_alt_mr TEXT,
  featured_image_alt_en TEXT,
  
  -- SEO
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  
  -- Status & Workflow
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED')),
  author_id UUID NOT NULL REFERENCES profiles(id),
  reviewer_id UUID REFERENCES profiles(id),
  
  -- Features
  is_featured BOOLEAN DEFAULT false,
  is_breaking BOOLEAN DEFAULT false,
  views_count INT DEFAULT 0,
  
  -- Timestamps
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP
);

-- ============================================================================
-- 4. CITIZEN_REPORTS TABLE (Community Reporting)
-- ============================================================================
CREATE TABLE IF NOT EXISTS citizen_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_mr TEXT NOT NULL,
  title_en TEXT,
  description_mr TEXT NOT NULL,
  description_en TEXT,
  
  -- Reporter
  reporter_id UUID NOT NULL REFERENCES profiles(id),
  reporter_name TEXT,
  reporter_email TEXT,
  reporter_phone TEXT,
  
  -- Location
  taluka_id TEXT,
  location_description TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  
  -- Media
  image_urls TEXT[],
  video_url TEXT,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'INVESTIGATING', 'PUBLISHED', 'REJECTED')),
  priority TEXT DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'CRITICAL')),
  
  -- Links
  linked_news_id UUID REFERENCES news(id),
  assigned_to_id UUID REFERENCES profiles(id),
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP
);

-- ============================================================================
-- 5. ADVERTISEMENTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS advertisements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  
  -- Content
  image_url TEXT,
  video_url TEXT,
  landing_url TEXT,
  
  -- Placement
  placement_type TEXT NOT NULL CHECK (placement_type IN ('HOME_TOP', 'HOME_SIDEBAR', 'NEWS_SIDE', 'FOOTER', 'STORY_INLINE')),
  position_order INT,
  
  -- Advertiser
  advertiser_id UUID REFERENCES profiles(id),
  advertiser_name TEXT,
  advertiser_email TEXT,
  advertiser_phone TEXT,
  
  -- Dates & Status
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  active BOOLEAN DEFAULT true,
  
  -- Metrics
  impressions INT DEFAULT 0,
  clicks INT DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 6. REVENUE TABLE (Financial Tracking)
-- ============================================================================
CREATE TABLE IF NOT EXISTS revenue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_id UUID REFERENCES advertisements(id),
  reporter_id UUID REFERENCES profiles(id),
  revenue_type TEXT NOT NULL CHECK (revenue_type IN ('AD_IMPRESSIONS', 'AD_CLICKS', 'COMMISSION', 'BONUS', 'OTHER')),
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'INR',
  description TEXT,
  
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'PAID')),
  paid_date DATE,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 7. NOTIFICATIONS TABLE (System & Push)
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  recipient_id UUID REFERENCES profiles(id),
  news_id UUID REFERENCES news(id),
  
  title_mr TEXT NOT NULL,
  title_en TEXT,
  body_mr TEXT,
  body_en TEXT,
  
  notification_type TEXT NOT NULL CHECK (notification_type IN ('BREAKING_NEWS', 'NEW_ARTICLE', 'SYSTEM', 'ALERT')),
  
  read_at TIMESTAMP,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 8. COMMENTS TABLE (Future Use)
-- ============================================================================
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  news_id UUID NOT NULL REFERENCES news(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id),
  parent_comment_id UUID REFERENCES comments(id),
  
  content_text TEXT NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SPAM')),
  
  likes_count INT DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 9. ACTIVITY_LOG TABLE (Audit Trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  
  details JSONB,
  ip_address TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_status ON profiles(status);
CREATE INDEX idx_news_status ON news(status);
CREATE INDEX idx_news_category ON news(category_id);
CREATE INDEX idx_news_author ON news(author_id);
CREATE INDEX idx_news_published_at ON news(published_at DESC);
CREATE INDEX idx_news_is_featured ON news(is_featured);
CREATE INDEX idx_citizen_reports_status ON citizen_reports(status);
CREATE INDEX idx_citizen_reports_priority ON citizen_reports(priority);
CREATE INDEX idx_advertisements_active ON advertisements(active);
CREATE INDEX idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX idx_notifications_read ON notifications(read_at);
CREATE INDEX idx_revenue_reporter ON revenue(reporter_id);
CREATE INDEX idx_comments_news ON comments(news_id);
CREATE INDEX idx_activity_log_user ON activity_log(user_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE news ENABLE ROW LEVEL SECURITY;
ALTER TABLE citizen_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all, update own
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- News: Published visible to all, drafts only to author/admin
CREATE POLICY "news_select" ON news FOR SELECT USING (
  status = 'PUBLISHED' 
  OR auth.uid() = author_id 
  OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'ADMIN')
);
CREATE POLICY "news_insert" ON news FOR INSERT WITH CHECK (
  (SELECT role FROM profiles WHERE id = auth.uid()) IN ('REPORTER', 'ADMIN', 'SUPER_ADMIN')
);
CREATE POLICY "news_update" ON news FOR UPDATE USING (
  auth.uid() = author_id 
  OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'ADMIN')
);

-- Citizen Reports: Published visible, own visible
CREATE POLICY "citizen_reports_select" ON citizen_reports FOR SELECT USING (
  status = 'PUBLISHED'
  OR auth.uid() = reporter_id
  OR (SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'ADMIN')
);

-- Notifications: Users see own
CREATE POLICY "notifications_select" ON notifications FOR SELECT USING (
  auth.uid() = recipient_id
  OR (SELECT role FROM profiles WHERE id = auth.uid()) = 'SUPER_ADMIN'
);

-- ============================================================================
-- SAMPLE DATA (Optional - Remove for production)
-- ============================================================================

-- Insert categories
INSERT INTO news_categories (name_en, name_mr, slug, color) VALUES
('City', 'शहर', 'city', '#3b82f6'),
('State', 'राज्य', 'state', '#8b5cf6'),
('Sports', 'खेळ', 'sports', '#ec4899'),
('Business', 'व्यापार', 'business', '#f59e0b'),
('Agriculture', 'कृषी', 'agriculture', '#10b981'),
('Education', 'शिक्षण', 'education', '#06b6d4'),
('Entertainment', 'मनोरंजन', 'entertainment', '#ef4444'),
('Opinion', 'मत', 'opinion', '#6366f1')
ON CONFLICT (name_en) DO NOTHING;
