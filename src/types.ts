/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User Roles
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'REPORTER' | 'CITIZEN' | 'VISITOR';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  registeredAt: string;
}

// News Statuses
export type NewsStatus =
  | 'Draft'
  | 'Pending'
  | 'Pending Review'
  | 'Approved'
  | 'Rejected'
  | 'Published'
  | 'Archived';

// Predefined Categories
export type NewsCategory =
  | 'politics'
  | 'crime'
  | 'education'
  | 'agriculture'
  | 'sports'
  | 'business'
  | 'entertainment'
  | 'health'
  | 'technology'
  | 'gov_schemes'
  | 'local';

export interface CategoryInfo {
  id: NewsCategory;
  nameMr: string;
  nameEn: string;
}

export const NEWS_CATEGORIES: CategoryInfo[] = [
  { id: 'politics', nameMr: 'राजकारण (Politics)', nameEn: 'Politics' },
  { id: 'crime', nameMr: 'गुन्हेगारी (Crime)', nameEn: 'Crime' },
  { id: 'education', nameMr: 'शिक्षण (Education)', nameEn: 'Education' },
  { id: 'agriculture', nameMr: 'कृषी (Agriculture)', nameEn: 'Agriculture' },
  { id: 'sports', nameMr: 'क्रीडा (Sports)', nameEn: 'Sports' },
  { id: 'business', nameMr: 'व्यापार-व्यवसाय (Business)', nameEn: 'Business' },
  { id: 'entertainment', nameMr: 'मनोरंजन (Entertainment)', nameEn: 'Entertainment' },
  { id: 'health', nameMr: 'आरोग्य (Health)', nameEn: 'Health' },
  { id: 'technology', nameMr: 'तंत्रज्ञान (Technology)', nameEn: 'Technology' },
  { id: 'gov_schemes', nameMr: 'शासकीय योजना (Gov Schemes)', nameEn: 'Government Schemes' },
  { id: 'local', nameMr: 'स्थानिक घडामोडी (Local)', nameEn: 'Local News' }
];

// Predefined Talukas of Solapur
export type SolapurTaluka =
  | 'solapur_city'
  | 'akkalkot'
  | 'barshi'
  | 'pandharpur'
  | 'sangola'
  | 'mohol'
  | 'madha'
  | 'mangallwedha'
  | 'malshiras'
  | 'karmala';

export interface TalukaInfo {
  id: SolapurTaluka;
  nameMr: string;
  nameEn: string;
}

export const SOLAPUR_TALUKAS: TalukaInfo[] = [
  { id: 'solapur_city', nameMr: 'सोलापूर शहर', nameEn: 'Solapur City' },
  { id: 'akkalkot', nameMr: 'अक्कलकोट', nameEn: 'Akkalkot' },
  { id: 'barshi', nameMr: 'बार्शी', nameEn: 'Barshi' },
  { id: 'pandharpur', nameMr: 'पंढरपूर', nameEn: 'Pandharpur' },
  { id: 'sangola', nameMr: 'सांगोला', nameEn: 'Sangola' },
  { id: 'mohol', nameMr: 'मोहोळ', nameEn: 'Mohol' },
  { id: 'madha', nameMr: 'माढा', nameEn: 'Madha' },
  { id: 'mangallwedha', nameMr: 'मंगळवेढा', nameEn: 'Mangalwedha' },
  { id: 'malshiras', nameMr: 'माळशिरस', nameEn: 'Malshiras' },
  { id: 'karmala', nameMr: 'करमाळा', nameEn: 'Karmala' }
];

// News Fields
export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullContent: string;
  featuredImage: string;
  additionalImages?: string[];
  videoUrl?: string;
  category: NewsCategory;
  taluka: SolapurTaluka;
  tags: string[];
  isBreaking: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  publishDate: string;
  status: NewsStatus;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  viewsCount: number;
  sharesCount: number;
  likesCount: number;
  comments?: ArticleComment[];
  
  // SEO Meta
  seoTitle?: string;
  seoDescription?: string;
  metaKeywords?: string[];
}

export interface ArticleComment {
  id: string;
  userName: string;
  text: string;
  createdAt: string;
}

// Advertisements
export type AdSlot =
  | 'HOME_TOP'
  | 'HOME_MIDDLE'
  | 'HOME_BOTTOM'
  | 'NEWS_TOP'
  | 'NEWS_MIDDLE'
  | 'NEWS_BOTTOM'
  | 'SIDEBAR'
  | 'FOOTER';

export type AdStatus = 'Draft' | 'Active' | 'Expired' | 'Cancelled';

export interface Advertisement {
  id: string;
  advertiserName: string;
  businessName: string;
  mobileNumber: string;
  bannerImage: string;
  redirectUrl: string;
  amount: number;
  paidAmount: number;
  pendingAmount: number;
  startDate: string;
  endDate: string;
  slot: AdSlot;
  status: AdStatus;
  impressions: number;
  clicks: number;
}

// Photo Gallery
export interface PhotoAlbum {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  images: string[];
  category: string;
  createdAt: string;
}

// Video Gallery
export interface VideoItem {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  isFeatured: boolean;
  createdAt: string;
}

// E-Paper
export interface EPaper {
  id: string;
  date: string;
  pdfUrl: string;
  title: string;
  thumbnail: string;
  pagesCount: number;
}

// Citizen Reports
export type CitizenReportStatus = 'PENDING' | 'INVESTIGATING' | 'PUBLISHED' | 'REJECTED' | 'CONVERTED';

export interface CitizenReport {
  id: string;
  reporterName: string;
  mobileNumber: string;
  newsTitle: string;
  description: string;
  images: string[];
  videoUrl?: string;
  status: CitizenReportStatus;
  submittedAt: string;
}

// Audit Logs
export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  ipAddress: string;
  timestamp: string;
  details: string;
}

// System settings
export interface PortalSettings {
  logoUrl: string;
  brandName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  whatsappGroup: string;
  facebookUrl: string;
  telegramChannel: string;
  seoTitle: string;
  seoDescription: string;
  metaKeywords: string[];
}
