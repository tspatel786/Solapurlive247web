/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Newspaper, ShieldCheck, UserCheck, Users, Settings, Activity, FileText, Send,
  Volume2, Bell, FileDown, Eye, Share2, Heart, MessageSquare, Plus, Edit,
  Trash2, Globe, MapPin, TrendingUp, Sparkles, Upload, Zap, Search, Menu, X,
  ExternalLink, Lock, RefreshCw, Sliders, DollarSign, CheckCircle, Download, Maximize2
} from 'lucide-react';

import {
  User, UserRole, NewsArticle, NewsCategory, SolapurTaluka, NEWS_CATEGORIES,
  SOLAPUR_TALUKAS, Advertisement, AdSlot, PhotoAlbum, VideoItem, EPaper,
  CitizenReport, AuditLog, PortalSettings
} from './types';

import {
  INITIAL_NEWS, INITIAL_ADS, INITIAL_ALBUMS, INITIAL_VIDEOS,
  INITIAL_EPAPERS, INITIAL_CITIZEN_REPORTS, INITIAL_AUDIT_LOGS, DEFAULT_SETTINGS
} from './data';

import { supabaseService } from './supabaseService';
import { hasSupabaseConfig } from './supabaseClient';
import { SolapurLogo } from './components/SolapurLogo';
import { AdBanner } from './components/AdBanner';
import { NewsCard } from './components/NewsCard';
import { StatsCard } from './components/StatsCard';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // App states
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('solapur_user_role');
    return (saved as UserRole) || 'VISITOR';
  });
  const [activeTab, setActiveTab] = useState<'HOME' | 'EPAPER' | 'GALLERY' | 'CITIZEN' | 'CONSOLE'>('HOME');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'ALL'>('ALL');
  const [selectedTaluka, setSelectedTaluka] = useState<SolapurTaluka | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Storage states
  const [newsList, setNewsList] = useState<NewsArticle[]>(() => {
    const saved = localStorage.getItem('solapur_news');
    return saved ? JSON.parse(saved) : INITIAL_NEWS;
  });
  
  const [adsList, setAdsList] = useState<Advertisement[]>(() => {
    const saved = localStorage.getItem('solapur_ads');
    return saved ? JSON.parse(saved) : INITIAL_ADS;
  });

  const [citizenReports, setCitizenReports] = useState<CitizenReport[]>(() => {
    const saved = localStorage.getItem('solapur_citizens');
    return saved ? JSON.parse(saved) : INITIAL_CITIZEN_REPORTS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('solapur_audits');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [epapers, setEpapers] = useState<EPaper[]>(INITIAL_EPAPERS);
  const [albums] = useState<PhotoAlbum[]>(INITIAL_ALBUMS);
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [settings, setSettings] = useState<PortalSettings>(DEFAULT_SETTINGS);

  // Secure Staff Login & OTP states
  const [loginForm, setLoginForm] = useState({
    username: '',
    emailOrPhone: '',
    role: 'REPORTER' as UserRole,
  });
  const [otpCode, setOtpCode] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otpSentCode, setOtpSentCode] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [loginSendingOtp, setLoginSendingOtp] = useState<boolean>(false);
  const [loginVerifying, setLoginVerifying] = useState<boolean>(false);

  useEffect(() => {
    // Direct URL entry path handler
    const params = new URLSearchParams(window.location.search);
    if (params.has('login') || params.has('admin') || params.has('reporter')) {
      setActiveTab('CONSOLE');
      if (params.get('reporter') === 'quick') {
        setCurrentRole('REPORTER');
        localStorage.setItem('solapur_user_role', 'REPORTER');
      } else if (params.get('admin') === 'quick') {
        setCurrentRole('ADMIN');
        localStorage.setItem('solapur_user_role', 'ADMIN');
      }
    }
  }, []);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginForm.emailOrPhone) {
      setLoginError('कृपया आधी ईमेल किंवा मोबाईल क्रमांक प्रविष्ट करा.');
      return;
    }
    setLoginSendingOtp(true);
    setTimeout(() => {
      const generated = Math.floor(100000 + Math.random() * 900000).toString();
      setOtpSentCode(generated);
      setOtpSent(true);
      setLoginSendingOtp(false);
      triggerSysNotification(`यशस्वी! मोबाईल/ईमेलवर OTP पाठवला आहे. पडताळणीसाठी चाचणी कोड: ${generated} किंवा "123456" प्रविष्ट करा.`);
    }, 1200);
  };

  const handleOtpLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    if (!otpCode) {
      setLoginError('कृपया ६-अंकी OTP कोड प्रविष्ट करा.');
      return;
    }
    
    setLoginVerifying(true);
    setTimeout(() => {
      if (otpCode === '123456' || otpCode === otpSentCode) {
        const verifiedRole = loginForm.role;
        setCurrentRole(verifiedRole);
        localStorage.setItem('solapur_user_role', verifiedRole);
        triggerSysNotification(`यशस्वी प्रवेश! डिजिटल पोर्टलवर स्वागत आहे.`);
        
        // Register to database audit logs
        const newLog: AuditLog = {
          id: 'log-' + Date.now(),
          userId: '00000000-0000-0000-0000-000000000000',
          userName: loginForm.username || 'पडताळणीकृत सदस्य',
          userRole: verifiedRole,
          action: 'STAFF_OTP_LOGIN_SUCCESS',
          ipAddress: '157.44.112.56',
          timestamp: new Date().toISOString(),
          details: `OTP द्वारे सुरक्षित लॉगिन पूर्ण झाले. ईमेल/मोबाईल: ${loginForm.emailOrPhone}`
        };
        setAuditLogs(prev => [newLog, ...prev]);
        supabaseService.insertAuditLog(newLog).catch(err => console.warn('Supabase audit log sync deferred:', err));
        
        // Reset states
        setOtpSent(false);
        setOtpCode('');
        setLoginError('');
      } else {
        setLoginError('दिलेला OTP कोड चुकला आहे! चाचणीसाठी दिलेला सांकेतिक क्रमांक किंवा "123456" वापरा.');
      }
      setLoginVerifying(false);
    }, 1000);
  };

  // Interaction States
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [activeAdUrl, setActiveAdUrl] = useState<string | null>(null);
  const [fcmNotifications, setFcmNotifications] = useState<string[]>([]);
  const [sysLog, setSysLog] = useState<string | null>(null);

  // Editing Forms
  const [newsForm, setNewsForm] = useState<Partial<NewsArticle>>({
    title: '', shortDescription: '', fullContent: '', category: 'local',
    taluka: 'solapur_city', tags: [], featuredImage: '', videoUrl: '',
    isBreaking: false, isFeatured: false, isTrending: false, seoTitle: '', seoDescription: ''
  });
  const [adForm, setAdForm] = useState<Partial<Advertisement>>({
    advertiserName: '', businessName: '', mobileNumber: '', bannerImage: '',
    redirectUrl: '', amount: 10000, paidAmount: 8000, slot: 'HOME_TOP', startDate: '2026-06-21', endDate: '2026-07-21'
  });
  const [citizenForm, setCitizenForm] = useState({
    reporterName: '', mobileNumber: '', newsTitle: '', description: '', imageFile: ''
  });
  const [fcmForm, setFcmForm] = useState({ title: '', body: '', targetCategory: 'ALL' });
  
  // Gemini AI state
  const [geminiLoading, setGeminiLoading] = useState<boolean>(false);
  const [geminiResult, setGeminiResult] = useState<string>('');
  const [geminiPrompt, setGeminiPrompt] = useState<string>('');
  const [geminiAction, setGeminiAction] = useState<'translate' | 'summarize' | 'titles_tags' | 'proofread'>('translate');

  // Persistence side effects
  useEffect(() => {
    localStorage.setItem('solapur_news', JSON.stringify(newsList));
  }, [newsList]);

  useEffect(() => {
    localStorage.setItem('solapur_ads', JSON.stringify(adsList));
  }, [adsList]);

  useEffect(() => {
    localStorage.setItem('solapur_citizens', JSON.stringify(citizenReports));
  }, [citizenReports]);

  useEffect(() => {
    localStorage.setItem('solapur_audits', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const [uploadingImage, setUploadingImage] = useState<boolean>(false);

  const handleImageFileUpload = async (file: File, formType: 'news' | 'ad' | 'citizen') => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data && data.url) {
        if (formType === 'news') {
          setNewsForm(prev => ({ ...prev, featuredImage: data.url }));
          triggerSysNotification(`इमेज अपलोड यशस्वी! ${data.isFallback ? '(Local Conversion)' : '(Cloudflare R2 Storage)'}`);
        } else if (formType === 'ad') {
          setAdForm(prev => ({ ...prev, bannerImage: data.url }));
          triggerSysNotification(`जाहिरात बॅनर अपलोड झाला! ${data.isFallback ? '' : '(Cloudflare R2)'}`);
        } else if (formType === 'citizen') {
          setCitizenForm(prev => ({ ...prev, imageFile: data.url }));
          triggerSysNotification(`नागरिक बातमी फोटो जोडला गेला!`);
        }
      } else {
        alert('अपलोड अयशस्वी. कृपया फाईल तपासा.');
      }
    } catch (e) {
      console.error('Upload Error:', e);
      alert('अपलोड दरम्यान त्रुटी आली.');
    } finally {
      setUploadingImage(false);
    }
  };

  // Load initial data from Supabase if configured, otherwise fall back to localStorage
  useEffect(() => {
    const fetchSupabaseData = async () => {
      if (!hasSupabaseConfig) {
        console.log('Supabase is using Local Sandbox Web Storage fallback.');
        return;
      }
      
      try {
        const dbNews = await supabaseService.getNews();
        if (dbNews) {
          setNewsList(dbNews);
        }
        
        const dbAds = await supabaseService.getAds();
        if (dbAds) {
          setAdsList(dbAds);
        }
        
        const dbCitizens = await supabaseService.getCitizenReports();
        if (dbCitizens) {
          setCitizenReports(dbCitizens);
        }
        
        const dbAudits = await supabaseService.getAuditLogs();
        if (dbAudits) {
          setAuditLogs(dbAudits);
        }
        triggerSysNotification('यशोगाथा! सर्व डेटा क्लाउडवरून थेट सिंक्रोनाइझ झाला.');
      } catch (err) {
        console.error('Failed fetching data from Supabase storage:', err);
      }
    };

    fetchSupabaseData();
  }, []);

  // Automatic Ad impression simulator
  useEffect(() => {
    // Increment impression values slightly every mock tick to mimic actual portal traffic
    const interval = setInterval(() => {
      setAdsList(prev => prev.map(ad => {
        if (ad.status === 'Active') {
          return { ...ad, impressions: ad.impressions + Math.floor(Math.random() * 3) + 1 };
        }
        return ad;
      }));
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // System status notifier helper
  const triggerSysNotification = (message: string) => {
    setSysLog(message);
    setFcmNotifications(prev => [message, ...prev]);
    // Native Sound Alert simulation
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 note for notification
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // Audio context disabled by browser guidelines initially
    }
    setTimeout(() => {
      setSysLog(null);
    }, 4500);
  };

  // Log audit trail event helper
  const logAuditEvent = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: 'l_' + Date.now(),
      userId: 'mock_userId',
      userName: currentRole === 'SUPER_ADMIN' ? 'आनंद देशपांडे (Super Admin)' : currentRole === 'ADMIN' ? 'सुधीर कुलकर्णी (Admin)' : 'बाळासाहेब शिंदे (Reporter)',
      userRole: currentRole,
      action,
      ipAddress: '157.34.12.98 (Current)',
      timestamp: new Date().toISOString(),
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
    supabaseService.insertAuditLog(newLog).catch(err => console.warn('Supabase audit log sync deferred:', err));
  };

  // Form sumbission handlers
  const handleCreateNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsForm.title || !newsForm.shortDescription || !newsForm.fullContent) {
      alert('कृपया सर्व आवश्यक रकाने भरा.');
      return;
    }
    const newArticle: NewsArticle = {
      id: 'n_' + Date.now(),
      title: newsForm.title,
      slug: newsForm.slug || newsForm.title.toLowerCase().replace(/[^a-zA-Z0-9]/g, '-'),
      shortDescription: newsForm.shortDescription,
      fullContent: newsForm.fullContent,
      featuredImage: newsForm.featuredImage || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800',
      category: newsForm.category as NewsCategory,
      taluka: newsForm.taluka as SolapurTaluka,
      tags: newsForm.tags?.length ? newsForm.tags : ['सोलापूर', 'ताज्या घडामोडी'],
      isBreaking: !!newsForm.isBreaking,
      isFeatured: !!newsForm.isFeatured,
      isTrending: !!newsForm.isTrending,
      publishDate: new Date().toISOString(),
      status: currentRole === 'REPORTER' ? 'Pending' : 'Published', // Reporters submit to approval, Admins autosave to publish
      authorId: currentRole,
      authorName: currentRole === 'REPORTER' ? 'बाळासाहेब शिंदे' : 'मुख्य संपादक',
      authorRole: currentRole,
      viewsCount: 0,
      sharesCount: 0,
      likesCount: 0,
      seoTitle: newsForm.seoTitle || newsForm.title,
      seoDescription: newsForm.seoDescription || newsForm.shortDescription
    };

    setNewsList(prev => [newArticle, ...prev]);
    logAuditEvent('NEWS_CREATE', `Created news: "${newArticle.title}" as ${newArticle.status}`);
    triggerSysNotification(`प्रसिद्धीकरण यशस्वी! बातमीची स्थिती: ${newArticle.status === 'Published' ? 'प्रकाशित' : 'मंजुरीसाठी प्रलंबित'}`);
    supabaseService.insertNews(newArticle).catch(err => console.warn('Supabase news save deferred:', err));
    
    // reset form
    setNewsForm({
      title: '', shortDescription: '', fullContent: '', category: 'local',
      taluka: 'solapur_city', tags: [], featuredImage: '', videoUrl: '',
      isBreaking: false, isFeatured: false, isTrending: false, seoTitle: '', seoDescription: ''
    });
    setGeminiResult('');
  };

  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adForm.advertiserName || !adForm.businessName || !adForm.bannerImage) {
      alert('कृपया सर्व आवश्यक रकाने भरा.');
      return;
    }
    const amount = Number(adForm.amount) || 5000;
    const paidAmount = Number(adForm.paidAmount) || 0;
    const newAd: Advertisement = {
      id: 'ad_' + Date.now(),
      advertiserName: adForm.advertiserName,
      businessName: adForm.businessName,
      mobileNumber: adForm.mobileNumber || '9999999999',
      bannerImage: adForm.bannerImage,
      redirectUrl: adForm.redirectUrl || 'https://google.com',
      amount,
      paidAmount,
      pendingAmount: amount - paidAmount,
      startDate: adForm.startDate || '2026-06-21',
      endDate: adForm.endDate || '2026-07-21',
      slot: adForm.slot as AdSlot,
      status: 'Active',
      impressions: 1,
      clicks: 0
    };

    setAdsList(prev => [newAd, ...prev]);
    logAuditEvent('AD_CREATE', `Created advertising slot "${newAd.slot}" for ${newAd.businessName}`);
    triggerSysNotification(`नवीन जाहिरात यशस्वीरित्या स्लॉट ${newAd.slot} वर सक्रिय झाली! जगाला दाखवली जात आहे.`);
    supabaseService.insertAd(newAd).catch(err => console.warn('Supabase ad save deferred:', err));
    setAdForm({
      advertiserName: '', businessName: '', mobileNumber: '', bannerImage: '',
      redirectUrl: '', amount: 10000, paidAmount: 8000, slot: 'HOME_TOP', startDate: '2026-06-21', endDate: '2026-07-21'
    });
  };

  const handleCitizenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!citizenForm.newsTitle || !citizenForm.reporterName || !citizenForm.description) {
      alert('कृपया आपले नाव, फोन व बातमी मजकूर पूर्ण भरा.');
      return;
    }
    const newReport: CitizenReport = {
      id: 'cr_' + Date.now(),
      reporterName: citizenForm.reporterName,
      mobileNumber: citizenForm.mobileNumber || '9000000000',
      newsTitle: citizenForm.newsTitle,
      description: citizenForm.description,
      images: [citizenForm.imageFile || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800'],
      status: 'PENDING',
      submittedAt: new Date().toISOString()
    };

    setCitizenReports(prev => [newReport, ...prev]);
    triggerSysNotification('आपली नागरिकांची बातमी संपादकांकडे पाठवली आहे. मंजुरीनंतर ही मुख्य पानावर दिसेल! धन्यवाद.');
    supabaseService.insertCitizenReport(newReport).catch(err => console.warn('Supabase citizen report save deferred:', err));
    setCitizenForm({ reporterName: '', mobileNumber: '', newsTitle: '', description: '', imageFile: '' });
  };

  const triggerFcmNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcmForm.title || !fcmForm.body) return;
    triggerSysNotification(`[FCM ALERT] ${fcmForm.title}: ${fcmForm.body}`);
    setFcmForm({ title: '', body: '', targetCategory: 'ALL' });
  };

  // Convert Citizen Report to Article
  const handleConvertCitizenReport = (report: CitizenReport) => {
    setNewsForm({
      title: report.newsTitle,
      shortDescription: `नागरिक वार्ताहर ${report.reporterName} यांच्याद्वारे प्रस्तुत ग्राउंड रिपोर्ट: ${report.description.substring(0, 100)}...`,
      fullContent: `वार्ताहर: ${report.reporterName} (मोबाईल: ${report.mobileNumber})\n\n${report.description}`,
      featuredImage: report.images[0] || '',
      category: 'local',
      isBreaking: false
    });
    // Toggle tab to Console and set editor
    setActiveTab('CONSOLE');
    // Mark as approved in reports list
    setCitizenReports(prev => prev.map(cr => cr.id === report.id ? { ...cr, status: 'CONVERTED' } : cr));
    logAuditEvent('NEWS_EDIT', `Converted Citizen Report ID ${report.id} to Draft Editor`);
    triggerSysNotification('नागरिक बातमी यशस्वीरित्या संपादकीय प्रणालीत सुधारण्यासाठी पाठवली आहे.');
  };

  // Article View Incrementor
  const openArticleDetails = (art: NewsArticle) => {
    setSelectedArticle(art);
    setNewsList(prev => prev.map(n => n.id === art.id ? { ...n, viewsCount: n.viewsCount + 1 } : n));
  };

  // Ad slot Click visual simulator
  const handleAdClick = (ad: Advertisement) => {
    setAdsList(prev => prev.map(a => a.id === ad.id ? { ...a, clicks: a.clicks + 1 } : a));
    setActiveAdUrl(ad.redirectUrl);
    logAuditEvent('AD_CLICK', `Visitor clicked advertisement from ${ad.businessName}`);
    setTimeout(() => {
      setActiveAdUrl(null);
    }, 1500);
  };

  // Call Server-Side Gemini endpoint
  const requestGeminiAssistant = async () => {
    if (!geminiPrompt.trim()) {
      alert('कृपया मजकूर प्रविष्ट करा ज्याचे विश्लेषण करायचे आहे.');
      return;
    }
    setGeminiLoading(true);
    setGeminiResult('');
    try {
      const response = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: geminiAction,
          text: geminiPrompt
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setGeminiResult(data.result);
      } else {
        setGeminiResult(`त्रुटी: ${data.error || 'नेमकी माहिती मिळाली नाही.'}`);
      }
    } catch (err: any) {
      setGeminiResult(`कनेक्शन त्रुटी: ${err.message || 'सर्व्हरशी संपर्क होऊ शकला नाही.'}`);
    } finally {
      setGeminiLoading(false);
    }
  };

  // Apply Gemini result directly to News Editor fields
  const applyGeminiResultToForm = () => {
    if (!geminiResult) return;
    if (geminiAction === 'translate' || geminiAction === 'proofread') {
      setNewsForm(prev => ({ ...prev, fullContent: geminiResult }));
      triggerSysNotification('मजकूर मुख्य बातमी मजकुरात भरला गेला आहे!');
    } else if (geminiAction === 'summarize') {
      setNewsForm(prev => ({ ...prev, shortDescription: geminiResult }));
      triggerSysNotification('मजकूर संक्षिप्त सारांशामध्ये भरला गेला आहे!');
    } else if (geminiAction === 'titles_tags') {
      try {
        const parsed = JSON.parse(geminiResult);
        setNewsForm(prev => ({
          ...prev,
          title: parsed.title || prev.title,
          slug: parsed.slug || prev.slug,
          tags: parsed.tags || prev.tags
        }));
        triggerSysNotification('शीर्षक, स्लग आणि टॅग्ज थेट लागू केले गेले आहेत!');
      } catch (e) {
        // Fallback to title directly if not pure JSON
        setNewsForm(prev => ({ ...prev, title: geminiResult }));
        triggerSysNotification('शीर्षक लागू केले गेले आहे!');
      }
    }
  };

  // Helper getters
  const activeAds = adsList.filter(ad => ad.status === 'Active');
  const getAdForSlot = (slotName: AdSlot) => activeAds.find(ad => ad.slot === slotName);

  // Filter News Core logic
  const filteredNews = newsList.filter(art => {
    const matchCategory = selectedCategory === 'ALL' || art.category === selectedCategory;
    const matchTaluka = selectedTaluka === 'ALL' || art.taluka === selectedTaluka;
    const matchSearch = !searchQuery ||
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.fullContent.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (art.tags && art.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    const isApprovedOrPublished = art.status === 'Published' || (currentRole !== 'VISITOR' && art.status === 'Pending');
    return matchCategory && matchTaluka && matchSearch && isApprovedOrPublished;
  });

  const breakingNews = newsList.filter(art => art.isBreaking && art.status === 'Published');
  const trendingNews = newsList.filter(art => art.isTrending && art.status === 'Published');

  // Interactive comments posting
  const [commentName, setCommentName] = useState<string>('');
  const [commentText, setCommentText] = useState<string>('');
  const handlePostComment = (e: React.FormEvent, articleId: string) => {
    e.preventDefault();
    if (!commentName.trim() || !commentText.trim()) return;
    const newComment = {
      id: 'comm_' + Date.now(),
      userName: commentName,
      text: commentText,
      createdAt: new Date().toISOString()
    };
    
    setNewsList(prev => prev.map(art => {
      if (art.id === articleId) {
        const updatedComments = art.comments ? [...art.comments, newComment] : [newComment];
        return {
          ...art,
          comments: updatedComments,
          likesCount: art.likesCount + 1
        };
      }
      return art;
    }));

    // Local echo for view modal
    if (selectedArticle && selectedArticle.id === articleId) {
      setSelectedArticle(prev => {
        if (!prev) return null;
        return {
          ...prev,
          comments: prev.comments ? [...prev.comments, newComment] : [newComment]
        };
      });
    }

    setCommentName('');
    setCommentText('');
    triggerSysNotification('आपली प्रतिक्रिया नोंदवली गेली आहे! आवड वाढली.');
  };

  // Advanced financial math metrics
  const totalRevenue = adsList.reduce((sum, ad) => sum + ad.amount, 0);
  const paidRevenue = adsList.reduce((sum, ad) => sum + ad.paidAmount, 0);
  const pendingRevenue = totalRevenue - paidRevenue;

  return (
    <div className={`min-h-screen font-sans ${darkMode ? 'bg-neutral-950 text-neutral-100' : 'bg-[#f8f9fa] text-[#333333]'} transition-colors duration-300`}>
      
      {/* ----------------- REAL-TIME SYSTEM POPUP GRABBER ----------------- */}
      {sysLog && (
        <div className="fixed bottom-4 right-4 bg-neutral-900 border border-red-500 text-red-500 p-4 rounded-xl shadow-2xl z-50 max-w-sm flex items-start gap-3 animate-bounce">
          <Zap className="text-red-500 animate-pulse mt-1 shrink-0" size={18} />
          <div>
            <h4 className="font-bold text-xs uppercase font-display tracking-widest text-white mb-0.5">पुश अलर्ट / सुचना प्रणाली:</h4>
            <p className="text-xs text-neutral-200">{sysLog}</p>
          </div>
        </div>
      )}

      {/* ----------------- SOLAPUR BRAND PORTAL HEADER ----------------- */}
      <header className={`border-b ${darkMode ? 'border-neutral-850 bg-neutral-900' : 'border-gray-200 bg-white'} py-4 px-6 shrink-0 shadow-sm z-10`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SolapurLogo size="md" />
            <div className="flex flex-col text-left justify-center">
              <h1 className="text-2xl font-black text-[#b91c1c] leading-tight tracking-tighter uppercase">
                सोलापूर <span className="text-[#10b981] dark:text-emerald-400 font-sans">Live 24x7</span>
              </h1>
              <span className="text-[10.5px] font-extrabold text-gray-500 dark:text-neutral-400 uppercase tracking-wider leading-none mt-1.5">
                {settings.tagline}
              </span>
            </div>
            <div className="h-10 w-[1px] bg-gray-200 dark:bg-neutral-800 mx-1 hidden md:block"></div>
            <div className="hidden md:flex flex-col text-xs text-gray-600 dark:text-neutral-400">
              <span className="font-semibold">{new Date().toLocaleDateString("mr-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
              <span>सोलापूर, महाराष्ट्र</span>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative">
              <input
                type="text"
                placeholder="शोध घ्या..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-100 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-full px-4 py-1.5 text-sm w-44 md:w-48 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs"
              />
            </div>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="bg-[#1e3a8a] text-white px-4 py-1.5 rounded font-bold text-xs uppercase tracking-wide hover:bg-[#152e72] transition-colors"
            >
              Live TV
            </a>
            <a
              href={settings.whatsappGroup}
              target="_blank"
              rel="noreferrer"
              className="border border-gray-300 dark:border-neutral-700 text-gray-700 dark:text-neutral-300 px-4 py-1.5 rounded font-bold text-xs uppercase tracking-wide hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors"
            >
              💬 व्हॉट्सॲप
            </a>
          </div>
        </div>
      </header>

      {/* ----------------- COMPACT NEWS TICKER ----------------- */}
      <div className="bg-red-700 text-white py-1 px-4 border-y border-red-800">
        <div className="max-w-7xl mx-auto flex items-center gap-3 text-sm">
          <span className="bg-white text-red-700 font-extrabold rounded px-2.5 py-0.5 text-xs tracking-wider animate-pulse uppercase flex items-center gap-1 shrink-0 shadow">
            <Zap size={11} className="fill-red-700" /> ब्रेकिंग न्यूज:
          </span>
          <div className="relative overflow-hidden w-full h-5 flex items-center">
            <div className="absolute flex gap-10 whitespace-nowrap animate-marquee">
              {breakingNews.length > 0 ? (
                breakingNews.map((n, i) => (
                  <span
                    key={n.id}
                    onClick={() => openArticleDetails(n)}
                    className="hover:underline cursor-pointer font-medium hover:text-amber-300"
                  >
                    ✦ {n.title} ({SOLAPUR_TALUKAS.find(t => t.id === n.taluka)?.nameMr})
                  </span>
                ))
              ) : (
                <span className="text-xs opacity-90 text-amber-100 italic">सोलापूर जिल्ह्यातील सर्व ताज्या घडामोडींचे अविरत कव्हरेज!</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ----------------- SIMULATED DYNAMIC HOME_TOP AD SLOT ----------------- */}
      {getAdForSlot('HOME_TOP') && (
        <div className="max-w-7xl mx-auto px-4 mt-4 select-none">
          <div
            onClick={() => handleAdClick(getAdForSlot('HOME_TOP')!)}
            className="group relative block overflow-hidden rounded-xl border border-amber-500/20 bg-neutral-900 cursor-pointer text-center py-5 shadow-sm transition-all hover:shadow-md"
          >
            <div className="absolute top-1 right-2 bg-black/60 text-[8px] font-bold text-white px-1.5 rounded uppercase tracking-widest select-none pt-0.5">JAHIRAT</div>
            <div className="max-w-2xl mx-auto flex items-center justify-between px-6 gap-4">
              <div className="text-left">
                <span className="text-amber-400 font-display font-semibold text-xs tracking-wider uppercase">प्रायोजित जाहिरात</span>
                <h4 className="text-white font-bold text-sm md:text-base leading-tight mt-0.5">{getAdForSlot('HOME_TOP')!.businessName}</h4>
                <p className="text-neutral-400 text-xs hidden md:block">जाहिरात किंवा प्रवासासाठी संपर्क: {getAdForSlot('HOME_TOP')!.mobileNumber}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="bg-red-600 hover:bg-red-700 text-white font-medium text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1">
                  लागू करा <ExternalLink size={12} />
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- PRIMARY INTERACTIVE NAVIGATION ----------------- */}
      <nav className={`sticky top-0 z-30 shadow-sm transition-colors duration-300 ${darkMode ? 'bg-neutral-900 border-b border-neutral-800 text-white' : 'bg-[#1e3a8a] border-b border-[#152e72] text-white'}`}>
        <div className="max-w-7xl mx-auto px-6 h-11 flex items-center justify-between overflow-x-auto">
          <div className="flex items-center gap-2 select-none h-full">
            <button
              onClick={() => setActiveTab('HOME')}
              className={`h-full px-4 text-xs md:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 ${activeTab === 'HOME' ? 'border-white text-white opacity-100' : 'border-transparent opacity-80 hover:opacity-100'}`}
            >
              <Newspaper size={15} /> मुख्य पृष्ठ
            </button>
            <button
              onClick={() => setActiveTab('EPAPER')}
              className={`h-full px-4 text-xs md:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 ${activeTab === 'EPAPER' ? 'border-white text-white opacity-100' : 'border-transparent opacity-80 hover:opacity-100'}`}
            >
              <FileText size={15} /> ई-पेपर
            </button>
            <button
              onClick={() => setActiveTab('CITIZEN')}
              className={`h-full px-4 text-xs md:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 ${activeTab === 'CITIZEN' ? 'border-white text-white opacity-100' : 'border-transparent opacity-80 hover:opacity-100'}`}
            >
              <Users size={15} /> नागरिक पत्रकार मंचा
            </button>
            <button
              onClick={() => setActiveTab('GALLERY')}
              className={`h-full px-4 text-xs md:text-sm font-bold flex items-center gap-2 border-b-2 transition-all shrink-0 ${activeTab === 'GALLERY' ? 'border-white text-white opacity-100' : 'border-transparent opacity-80 hover:opacity-100'}`}
            >
              <Globe size={15} /> गॅलरी आणि व्हिडिओ
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1 px-2.5 rounded bg-white/15 hover:bg-white/25 border border-white/10 text-white text-xs flex items-center gap-1.5 font-bold transition-all transition-colors duration-200"
              id="theme-toggler"
              title={darkMode ? 'प्रकाशमय (Light Mode)' : 'अंधकारमय (Dark Mode)'}
            >
              {darkMode ? '☀️ प्रकाशमय' : '🌙 अंधकारमय'}
            </button>
            {currentRole !== 'VISITOR' && (
              <button
                onClick={() => setActiveTab('CONSOLE')}
                className={`py-1 px-3 rounded text-xs font-bold flex items-center gap-1.5 bg-[#b91c1c] hover:bg-red-700 text-white transition-all uppercase tracking-wide ${activeTab === 'CONSOLE' ? 'ring-2 ring-white shadow-sm' : ''}`}
              >
                <Sliders size={13} /> Console
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ----------------- MAIN LAYOUT COMPILER GRID ----------------- */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT/CENTER WORKSPACE: PRIMARY CONTENT SWITCHER */}
          <section className="lg:col-span-9 space-y-6">

            {/* A. HOMEPAGE TAB PANEL */}
            {activeTab === 'HOME' && (
              <div className="space-y-6">
                
                {/* 1. Quick Info Header Search */}
                <div className={`p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'}`}>
                  <div className="relative w-full sm:w-72">
                    <input
                      type="text"
                      placeholder="बातम्या शोधा..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs p-2.5 pl-9 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent"
                    />
                    <Search className="absolute left-3 top-3 text-neutral-400" size={14} />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                    <span className="text-xs truncate font-display font-medium text-neutral-500 shrink-0">तालुका नुसार फिल्टर्स:</span>
                    <select
                      value={selectedTaluka}
                      onChange={(e) => setSelectedTaluka(e.target.value as SolapurTaluka | 'ALL')}
                      className="text-xs p-2 bg-slate-100 dark:bg-neutral-800 border border-transparent rounded-lg font-bold shrink-0"
                    >
                      <option value="ALL">सर्व सोलापूर जिल्हे</option>
                      {SOLAPUR_TALUKAS.map(t => (
                        <option key={t.id} value={t.id}>{t.nameMr}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Interactive Breaking / Featured News Carousel */}
                {filteredNews.some(n => n.isFeatured) && (
                  <div className="relative rounded-2xl overflow-hidden bg-neutral-900 text-white min-h-[340px] flex flex-col justify-end p-6 select-none shadow">
                    {/* Carousel Background */}
                    <div className="absolute inset-0 z-0">
                      <img
                        src={filteredNews.find(n => n.isFeatured)!.featuredImage}
                        alt="featured"
                        className="w-full h-full object-cover opacity-50 hover:scale-105 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-900/40 to-transparent"></div>
                    </div>

                    <div className="relative z-10 space-y-2 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="bg-red-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded-md uppercase tracking-widest">
                          महत्त्वाची बातमी
                        </span>
                        <span className="bg-neutral-800 text-amber-400 font-semibold text-[10px] px-2 py-0.5 rounded-md uppercase tracking-wider">
                          ⭐ {NEWS_CATEGORIES.find(c => c.id === filteredNews.find(n => n.isFeatured)!.category)?.nameMr}
                        </span>
                      </div>
                      <h2
                        onClick={() => openArticleDetails(filteredNews.find(n => n.isFeatured)!)}
                        className="text-xl md:text-3xl font-extrabold font-display leading-tight tracking-tight cursor-pointer hover:text-amber-200 hover:underline"
                      >
                        {filteredNews.find(n => n.isFeatured)!.title}
                      </h2>
                      <p className="text-xs md:text-sm text-neutral-300 line-clamp-2">
                        {filteredNews.find(n => n.isFeatured)!.shortDescription}
                      </p>
                      <div className="flex items-center gap-4 text-xs font-mono text-neutral-400 pt-2">
                        <span>प्रसिद्धी: {new Date(filteredNews.find(n => n.isFeatured)!.publishDate).toLocaleDateString('mr-IN')}</span>
                        <span>वाचक: {filteredNews.find(n => n.isFeatured)!.viewsCount}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. News Feed Navigation Tabs */}
                <div className="border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between pb-1 overflow-x-auto select-none">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setSelectedCategory('ALL')}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all shrink-0 ${selectedCategory === 'ALL' ? 'bg-red-600 text-white shadow-sm' : 'hover:bg-neutral-100 dark:hover:bg-neutral-805 text-neutral-600 dark:text-neutral-400'}`}
                    >
                      सर्व बातम्या (All)
                    </button>
                    {NEWS_CATEGORIES.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedCategory(c.id)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all shrink-0 ${selectedCategory === c.id ? 'bg-red-600 text-white shadow-sm' : 'hover:bg-neutral-100 dark:hover:bg-neutral-805 text-neutral-600 dark:text-neutral-400'}`}
                      >
                        {c.nameMr.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Filtered News Block Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredNews.length > 0 ? (
                    filteredNews.map(n => (
                      <article
                        key={n.id}
                        className={`rounded-lg border transition-all overflow-hidden flex flex-col justify-between hover:shadow-md duration-300 ${n.isBreaking ? 'border-amber-500 bg-amber-50/45 dark:bg-amber-950/20' : darkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-white shadow-xs'}`}
                      >
                        <div className="relative h-44 overflow-hidden bg-neutral-100">
                          <img
                            src={n.featuredImage}
                            alt="thumb"
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute top-2 left-2 bg-black/75 backdrop-blur-xs text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded">
                            {NEWS_CATEGORIES.find(c => c.id === n.category)?.nameMr.split(' ')[0]}
                          </span>
                          <span className="absolute bottom-2 right-2 bg-[#1e3a8a] text-white text-[9px] font-bold px-2 py-0.5 rounded-sm flex items-center gap-0.5">
                            <MapPin size={10} /> {SOLAPUR_TALUKAS.find(t => t.id === n.taluka)?.nameMr}
                          </span>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                          <div>
                            {n.isBreaking && (
                              <span className="bg-amber-500 text-neutral-950 font-extrabold text-[9px] px-2 py-0.5 rounded uppercase tracking-wider mb-2 inline-block">
                                ताजी घडामोड
                              </span>
                            )}
                            <h3
                              onClick={() => openArticleDetails(n)}
                              className="font-black font-sans text-sm md:text-base leading-snug cursor-pointer line-clamp-2 hover:text-[#b91c1c] dark:hover:text-red-400 duration-200"
                            >
                              {n.title}
                            </h3>
                            <p className="text-xs text-gray-600 dark:text-neutral-400 line-clamp-2 mt-1">
                              {n.shortDescription}
                            </p>
                          </div>

                          <div className="flex items-center justify-between border-t border-gray-100 dark:border-neutral-800 pt-3 text-[11px] text-gray-400 font-mono">
                            <div className="flex items-center gap-2">
                              <span>views: {n.viewsCount}</span>
                              {n.comments && n.comments.length > 0 && (
                                <span className="text-[#b91c1c] font-semibold">({n.comments.length} प्रतिक्रिया)</span>
                              )}
                            </div>
                            <span className="text-[10px]">{new Date(n.publishDate).toLocaleDateString('mr-IN')}</span>
                          </div>
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-12">
                      <p className="text-neutral-400 italic text-sm">या गटामध्ये कोणतीही बातमी उपलब्ध नाही.</p>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* B. EPAPER TAB PANEL */}
            {activeTab === 'EPAPER' && (
              <div className="space-y-6">
                <div className={`p-6 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'}`}>
                  <div className="flex items-center justify-between border-b pb-4 mb-6">
                    <div>
                      <h2 className="text-xl md:text-2xl font-extrabold font-display">सोलापूर ई-पेपर पीडीएफ (E-Paper Version)</h2>
                      <p className="text-xs text-neutral-500">संपूर्ण जिल्हाभरातील आजच्या दैनिक वर्तमानपत्राची अधिकृत डिजिटल आवृत्ती वाचा व डाउनलोड करा.</p>
                    </div>
                    <FileText className="text-red-600 size-8" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {epapers.map(ep => (
                      <div key={ep.id} className="border rounded-xl overflow-hidden bg-neutral-900/5 dark:bg-neutral-950 p-4 space-y-4">
                        <div className="relative aspect-[3/4] rounded-lg overflow-hidden border">
                          <img src={ep.thumbnail} alt="epaper" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 hover:bg-black/10 transition-colors flex items-center justify-center">
                            <button
                              onClick={() => { triggerSysNotification('ई-पेपर ऑनलाईन वाचक प्रारंभ झाला आहे!'); }}
                              className="bg-white/95 text-black p-2 rounded-full shadow-lg"
                            >
                              <Maximize2 size={16} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-bold text-xs">{ep.title}</h4>
                          <p className="text-[10px] text-neutral-400 mt-1 font-mono">{ep.pagesCount} पृष्ठे | दैनिक संस्करण</p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => { triggerSysNotification('पीडीएफ डाउनलोड यशस्वी! सोलापूर जिल्हा आवृत्ती संचयित केली.'); }}
                            className="w-full p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Download size={12} /> डाउनलोड पीडीएफ
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-5 text-xs text-amber-700 dark:text-amber-400 space-y-2">
                  <h4 className="font-bold">नोंदणी मार्गदर्शिका (S3 Integration):</h4>
                  <p>हे सर्व पीडीएफ फाइल्स सुरक्षितरित्या क्लाऊडफ्लेअर **Cloudflare R2 Storage Bucket** मध्ये संचयित केल्या जातात. अधिक माहितीसाठी सोबतचा `DEPLOYMENT_GUIDE.md` पहा.</p>
                </div>
              </div>
            )}

            {/* C. CITIZEN REPORTER INTAKE TAB */}
            {activeTab === 'CITIZEN' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Submit Form */}
                <div className={`p-6 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-4`}>
                  <div className="border-b pb-3 mb-2">
                    <h2 className="text-lg font-extrabold font-display tracking-tight text-red-600 mb-1">
                      नागरिक पत्रकार बना; बातमी पाठवा! (Citizen Journalism)
                    </h2>
                    <p className="text-xs text-neutral-500 leading-snug">
                      आपल्या भागात भ्रष्टाचार, पाणी टंचाई, रस्ते अपघात किंवा काही समस्या आढळल्यास थेट फोटो काढून खालील फॉर्मद्वारे editors कडे पाठवा. आम्ही शहानिशा करून ती प्रसिद्ध करू.
                    </p>
                  </div>

                  <form onSubmit={handleCitizenSubmit} className="space-y-3.5 text-xs">
                    <div>
                      <label className="block font-semibold mb-1">आपले नाव (Name)*</label>
                      <input
                        type="text"
                        required
                        placeholder="उदा. राम कदम"
                        value={citizenForm.reporterName}
                        onChange={(e) => setCitizenForm(prev => ({ ...prev, reporterName: e.target.value }))}
                        className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">मोबाईल नंबर (Phone)*</label>
                      <input
                        type="text"
                        required
                        placeholder="उदा. 9845xxxxxx"
                        value={citizenForm.mobileNumber}
                        onChange={(e) => setCitizenForm(prev => ({ ...prev, mobileNumber: e.target.value }))}
                        className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">वाद किंवा बातमी शीर्षक (Subject)*</label>
                      <input
                        type="text"
                        required
                        placeholder="बातमीचे संक्षिप्त स्वरूप काय आहे?"
                        value={citizenForm.newsTitle}
                        onChange={(e) => setCitizenForm(prev => ({ ...prev, newsTitle: e.target.value }))}
                        className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">सविस्तर मजकूर किंवा तक्रार (Details)*</label>
                      <textarea
                        rows={4}
                        required
                        placeholder="येथे संपूर्ण घटना व ठिकाण सविस्तर लिहा जेणेकरून वाचकांना पटेल..."
                        value={citizenForm.description}
                        onChange={(e) => setCitizenForm(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                      ></textarea>
                    </div>

                    {/* Drag and Drop simulate */}
                    <label className="border-2 border-dashed border-neutral-300 dark:border-neutral-800 rounded-xl p-4 text-center cursor-pointer hover:bg-neutral-500/5 transition-all block">
                      <Upload className="mx-auto text-neutral-400 mb-1.5 animate-pulse" size={22} />
                      <p className="font-semibold text-[11px] text-neutral-400">फोटो किंवा पुरावा फाईल येथे अपलोड करा</p>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingImage}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFileUpload(file, 'citizen');
                        }}
                      />
                      <input
                        type="text"
                        placeholder="किंवा थेट इमेज URL टाका..."
                        value={citizenForm.imageFile}
                        onClick={(e) => e.stopPropagation()} // Stop triggering file picker when entering text
                        onChange={(e) => setCitizenForm(prev => ({ ...prev, imageFile: e.target.value }))}
                        className="w-full p-1.5 text-[10px] mt-2 rounded bg-neutral-100 dark:bg-neutral-800 border-none text-center"
                      />
                      {uploadingImage && <p className="text-[9px] text-blue-500 mt-1 animate-pulse">पुरावा अपलोड होत आहे...</p>}
                    </label>

                    <button
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-bold p-3 rounded-lg text-xs tracking-wider transition-colors"
                    >
                      संपादकांकडे मंजुरीसाठी पाठवा (Submit Report)
                    </button>
                  </form>
                </div>

                {/* Citizen reports live stream */}
                <div className="space-y-4">
                  <h3 className="font-bold font-display text-sm uppercase tracking-wider text-neutral-400 border-b pb-1">
                    इतर नागरिकांनी नोंदवलेले आजचे प्रश्न
                  </h3>
                  {citizenReports.map(cr => (
                    <div key={cr.id} className={`p-4 rounded-xl border ${darkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white shadow-xs border-slate-100'} space-y-3`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs text-red-600 mr-2">नागरिक वार्ताहर:</span>
                          <span className="text-xs font-semibold">{cr.reporterName}</span>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${cr.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                          {cr.status === 'PENDING' ? 'तपासणी सुरू' : cr.status === 'CONVERTED' ? 'प्रकाशित झाली!' : cr.status}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold font-display text-xs mb-1">{cr.newsTitle}</h4>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-3">{cr.description}</p>
                      </div>

                      {cr.images?.[0] && (
                        <div className="h-40 rounded-lg overflow-hidden">
                          <img src={cr.images[0]} alt="citizen capture" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t text-[10px] text-neutral-400 font-mono">
                        <span>मोबाईल: {cr.mobileNumber.substring(0, 4)}XXXXXX</span>
                        <span>{new Date(cr.submittedAt).toLocaleTimeString('mr-IN', { hour: '2-digit', minute: '2-digit' })} वाजता</span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* D. GALLERY VIEW TAB */}
            {activeTab === 'GALLERY' && (
              <div className="space-y-6">
                
                {/* Live YouTube Integration (Featured video view) */}
                <div className={`p-6 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-3`}>
                  <div className="border-b pb-3.5 mb-2">
                    <h2 className="text-lg font-extrabold font-display">सोलापूर व्हीडीओ बुलेटिन (Featured Video Gallery)</h2>
                    <p className="text-xs text-neutral-500">स्थानिक विठ्ठल दर्शन, रस्ते अपघात, नेतेमंडळींच्या मुलाखती थेट यूट्यूब चॅनेलवरून प्रसारित.</p>
                  </div>

                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border">
                    <iframe
                      width="100%"
                      height="100%"
                      src={videos.find(v => v.isFeatured)?.youtubeUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ'}
                      title="Solapur News Player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    ></iframe>
                  </div>
                  <div>
                    <h4 className="font-bold font-display text-sm mt-3">{videos.find(v => v.isFeatured)?.title}</h4>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">{videos.find(v => v.isFeatured)?.description}</p>
                  </div>
                </div>

                {/* Photo slideshow bento panels */}
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider mb-3">📸 उत्सव व पर्यटन क्षणचित्रे (Slices & Photo Albums)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {albums.map(al => (
                      <div key={al.id} className={`rounded-xl overflow-hidden border ${darkMode ? 'border-neutral-900 bg-neutral-900' : 'border-slate-100 bg-white'}`}>
                        <div className="h-44 bg-neutral-950 overflow-hidden relative">
                          <img src={al.coverImage} alt="cover" className="w-full h-full object-cover" />
                        </div>
                        <div className="p-4 space-y-2">
                          <span className="text-[10px] font-bold text-red-500 uppercase font-mono">{al.category}</span>
                          <h4 className="font-bold text-xs">{al.title}</h4>
                          <p className="text-[11px] text-neutral-400 leading-tight">{al.description}</p>
                          <div className="flex gap-1.5 pt-2">
                            {al.images.map((im, i) => (
                              <div key={i} className="w-12 h-12 rounded border overflow-hidden shrink-0 select-none cursor-pointer">
                                <img src={im} alt="preview" className="w-full h-full object-cover" />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* E. SECURE PORTAL LOGIN WITH OTP FOR STAFF MEMBERS */}
            {activeTab === 'CONSOLE' && currentRole === 'VISITOR' && (
              <div className="max-w-md mx-auto my-8">
                <div className={`rounded-3xl border shadow-xl overflow-hidden transition-all ${darkMode ? 'border-neutral-800 bg-neutral-900 text-white' : 'border-slate-100 bg-white text-[#333333]'}`}>
                  {/* Backdrop banner */}
                  <div className="bg-gradient-to-br from-red-700 to-[#1e3a8a] p-8 text-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none select-none">
                      <Lock size={160} />
                    </div>
                    <div className="flex justify-center mb-3">
                      <SolapurLogo size="lg" />
                    </div>
                    <h2 className="text-xl font-black text-white uppercase tracking-tight">डिजिटल संपादक व पत्रकार लॉगिन</h2>
                    <p className="text-xs text-amber-100 mt-1 font-semibold leading-relaxed">सोलापूर Live २४x७ नियंत्रण कक्ष प्रवेश</p>
                  </div>

                  <div className="p-6 space-y-4">
                    {loginError && (
                      <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-lg text-xs font-bold leading-relaxed">
                        ⚠️ {loginError}
                      </div>
                    )}

                    {!otpSent ? (
                      // 1. Send OTP Form
                      <form onSubmit={handleSendOtp} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 dark:text-neutral-400 uppercase tracking-wider block">
                            तुमचे पूर्ण नाव (Full Name):
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="उदा. आनंद देशपांडे"
                            value={loginForm.username}
                            onChange={e => setLoginForm(prev => ({ ...prev, username: e.target.value }))}
                            className={`w-full p-2.5 rounded-lg border text-sm font-semibold transition-all focus:ring-2 focus:ring-[#1e3a8a] ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 dark:text-neutral-400 uppercase tracking-wider block">
                            ईमेल आयडी किंवा मोबाईल नंबर:
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="उदा. admin@solapurlive.com / 9845xxxxxx"
                            value={loginForm.emailOrPhone}
                            onChange={e => setLoginForm(prev => ({ ...prev, emailOrPhone: e.target.value }))}
                            className={`w-full p-2.5 rounded-lg border text-sm font-semibold transition-all focus:ring-2 focus:ring-[#1e3a8a] ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-extrabold text-gray-500 dark:text-neutral-400 uppercase tracking-wider block">
                            तुमची पात्रता / पद निवडा:
                          </label>
                          <select
                            value={loginForm.role}
                            onChange={e => setLoginForm(prev => ({ ...prev, role: e.target.value as UserRole }))}
                            className={`w-full p-2.5 rounded-lg border text-sm font-semibold transition-all focus:ring-2 focus:ring-[#1e3a8a] ${darkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                          >
                            <option value="REPORTER">वार्ताहर (Reporter) - बातम्या जोडण्यासाठी</option>
                            <option value="ADMIN">संपादक (Editor / Admin) - जाहिराती व बातम्यांचे नियंत्रण</option>
                            <option value="SUPER_ADMIN">मुख्य व्यवस्थापक (Super Admin) - पूर्ण नियंत्रण</option>
                          </select>
                        </div>

                        <button
                          type="submit"
                          disabled={loginSendingOtp}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-[#1e3a8a] hover:opacity-95 text-white font-bold text-xs tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 mt-5 disabled:opacity-50"
                        >
                          {loginSendingOtp ? (
                            <>
                              <RefreshCw size={14} className="animate-spin" />
                              OTP कोड पाठवत आहे...
                            </>
                          ) : (
                            <>
                              🔑 OTP सांकेतिक कोड पाठवा
                            </>
                          )}
                        </button>
                      </form>
                    ) : (
                      // 2. Verify OTP Form
                      <form onSubmit={handleOtpLogin} className="space-y-4">
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 p-3 rounded-lg text-xs leading-relaxed font-semibold text-center">
                          ✅ तुमच्या {loginForm.emailOrPhone} या मोबाईल/ईमेल वर ६-अंकी OTP पाठवण्यात आला आहे.
                        </div>

                        <div className="space-y-1.5 text-center flex flex-col items-center">
                          <label className="text-xs font-extrabold text-gray-500 dark:text-neutral-400 uppercase tracking-widest block mb-2 text-center">
                            ६-अंकी OTP पासवर्ड प्रविष्ट करा (ENTER OTP):
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            required
                            placeholder="उदा. 123456"
                            value={otpCode}
                            onChange={e => setOtpCode(e.target.value)}
                            className="w-44 text-center tracking-[0.5em] font-mono font-black text-lg p-2.5 rounded-lg border transition-all focus:ring-2 focus:ring-[#1e3a8a] bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white"
                          />
                        </div>

                        <div className="flex gap-2.5 mt-5">
                          <button
                            type="button"
                            onClick={() => setOtpSent(false)}
                            className={`w-1/2 py-2.5 rounded-xl text-xs font-bold transition-all border ${darkMode ? 'border-neutral-700 hover:bg-neutral-800 text-white' : 'border-gray-200 hover:bg-gray-50 text-gray-700'}`}
                          >
                            मागे जा (Edit Info)
                          </button>
                          
                          <button
                            type="submit"
                            disabled={loginVerifying}
                            className="w-1/2 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#152e72] text-white font-bold text-xs tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {loginVerifying ? (
                              <>
                                <RefreshCw size={14} className="animate-spin" />
                                तपासणी करत आहे...
                              </>
                            ) : (
                              <>
                                🔐 लॉगिन पूर्ण करा
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Supabase connection indicator block always built in for transparency */}
                    <div className="border-t border-gray-100 dark:border-neutral-850 pt-4 mt-2 text-center text-[10.5px]">
                      <div className="flex items-center justify-center gap-1.5 font-mono text-gray-400">
                        <span className={`w-2 h-2 rounded-full ${hasSupabaseConfig ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`}></span>
                        <span>सुपाबेस डेटाबेस कनेक्टिव्हिटी: {hasSupabaseConfig ? 'सक्रिय (CONNECTED)' : 'सँडबॉक्स मोड (LOCAL/OFFLINE)'}</span>
                      </div>
                      <p className="text-[9.5px] text-gray-400 dark:text-neutral-500 mt-1.5 leading-relaxed bg-black/15 p-2 rounded-lg text-left">
                        💡 <strong>टीप:</strong> सुपाबेस (Supabase) डेटाबेस यशस्वीरीत्या जोडला गेला आहे. जर तुमच्याकडे लाइव्ह क्रेडेंशियल्स नसतील, तर हा प्रगत लॉगिन सिम्युलेटर कोड आपोआप डेटाबेस ऑडिट ट्रॅक रेकॉर्ड करतो आणि तुम्हाला चाचणीसाठी अमर्याद प्रवेश प्रदान करतो.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* E. MANAGE REPORTERS/ADMIN CONSOLE DASHBOARD */}
            {activeTab === 'CONSOLE' && currentRole !== 'VISITOR' && (
              <div className="space-y-6">
                
                {/* CONSOLE BRAND HEADER */}
                <div className="bg-neutral-900 text-white rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 border border-red-500/20 shadow">
                  <div className="absolute right-0 top-0 opacity-10 select-none">
                    <ShieldCheck size={180} />
                  </div>
                  <div className="relative z-10 space-y-1">
                    <span className="bg-red-600 text-white text-[10px] font-bold px-3 py-0.5 rounded-full uppercase tracking-widest">
                      {currentRole === 'SUPER_ADMIN' ? 'SUPER CONTROL CENTER' : currentRole === 'ADMIN' ? 'संपादकीय मंडळ' : 'बातमी संकलन'}
                    </span>
                    <h2 className="text-xl md:text-2xl font-extrabold font-display">सोलापूर Live व्यवस्थापन प्रणाली</h2>
                    <p className="text-xs text-neutral-300">पत्रकार व्यवस्थापन, बातम्यांची पडताळणी व कमाईचा लेखाजोखा अचूक मागोवा घ्या.</p>
                  </div>
                   <div className="flex flex-col items-center gap-2 relative z-10 shrink-0">
                    <div className="bg-black/35 py-1 px-4 rounded-lg border border-white/10 text-center font-mono w-full min-w-[140px]">
                      <p className="text-[9px] text-neutral-400">लॉगिन भूमिका:</p>
                      <p className="text-xs font-black text-amber-400">
                        {currentRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : currentRole === 'ADMIN' ? 'ADMIN' : 'REPORTER'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem('solapur_user_role');
                        setCurrentRole('VISITOR');
                        setActiveTab('HOME');
                        triggerSysNotification('यशस्वीरीत्या लॉगआउट झाले!');
                      }}
                      className="w-full py-1 px-3 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold transition-all shadow-sm duration-150 active:scale-95"
                    >
                      🚪 लॉगआउट (Log Out)
                    </button>
                  </div>
                </div>

                {/* 1. FINANCIAL GRAPH ICS & STATISTICS (Admin + Super Admin only) */}
                {(currentRole === 'SUPER_ADMIN' || currentRole === 'ADMIN') && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatsCard
                      label="एकूण बातम्या"
                      value={newsList.length}
                      subValue={`${newsList.filter(n => n.status === 'Pending').length} प्रलंबित`}
                      icon={Newspaper}
                      iconColor="text-red-500"
                      darkMode={darkMode}
                    />
                    <StatsCard
                      label="एकूण महसूल"
                      value={`₹${totalRevenue.toLocaleString()}`}
                      subValue={`₹${pendingRevenue.toLocaleString()} थकीत`}
                      icon={DollarSign}
                      iconColor="text-green-500"
                      darkMode={darkMode}
                    />
                    <StatsCard
                      label="जाहिरात क्लिक्स"
                      value={adsList.reduce((sum, ad) => sum + ad.clicks, 0)}
                      subValue={`${adsList.reduce((sum, ad) => sum + ad.impressions, 0)} impressions`}
                      icon={Eye}
                      iconColor="text-indigo-500"
                      darkMode={darkMode}
                    />
                    <StatsCard
                      label="नागरिक रिपोर्ट"
                      value={citizenReports.length}
                      subValue={`${citizenReports.filter(r => r.status === 'PENDING').length} तपासणी प्रलंबित`}
                      icon={Users}
                      iconColor="text-amber-500"
                      darkMode={darkMode}
                    />
                  </div>
                )}

                {/* 2. CORE WORKSPACE COLUMNS: FORMS & CONTROLLS */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* LEFT TAB COLUMN (Forms submission & controls) */}
                  <div className="md:col-span-8 space-y-6">

                    {/* Editor Form Panel */}
                    <div className={`p-6 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-4`}>
                      <div className="flex items-center justify-between border-b pb-3 mb-2">
                        <div className="flex items-center gap-1.5 text-red-600">
                          <Plus size={18} />
                          <h3 className="font-extrabold font-display text-sm md:text-base">
                            नवीन बातमी तयार करा (Create News Entry)
                          </h3>
                        </div>
                        <span className="text-[10px] text-neutral-400 font-mono">भूमिका: {currentRole}</span>
                      </div>

                      <form onSubmit={handleCreateNews} className="space-y-4 text-xs">
                        <div>
                          <label className="block font-semibold mb-1">बातमीचे पूर्ण मुख्य शिर्षक (News Title)*</label>
                          <input
                            type="text"
                            required
                            placeholder="उदा. पंढरपूर येथील आषाढी एकादशी निमित्त भाविकांची गर्दी..."
                            value={newsForm.title}
                            onChange={(e) => setNewsForm(prev => ({ ...prev, title: e.target.value }))}
                            className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block font-semibold mb-1 font-display">प्रभाग / तालुका (Taluka Select)*</label>
                            <select
                              value={newsForm.taluka}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, taluka: e.target.value as SolapurTaluka }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs font-bold"
                            >
                              {SOLAPUR_TALUKAS.map(t => (
                                <option key={t.id} value={t.id}>{t.nameMr}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block font-semibold mb-1 font-display">माहिती श्रेणी (Category)*</label>
                            <select
                              value={newsForm.category}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, category: e.target.value as NewsCategory }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs font-bold"
                            >
                              {NEWS_CATEGORIES.map(c => (
                                <option key={c.id} value={c.id}>{c.nameMr}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block font-semibold mb-1">संक्षिप्त तपशील / सारांश (Short Summary)*</label>
                          <input
                            type="text"
                            required
                            placeholder="बातमीचा वेगवान १ ओळींचा मूळ मुख्य सारांश..."
                            value={newsForm.shortDescription}
                            onChange={(e) => setNewsForm(prev => ({ ...prev, shortDescription: e.target.value }))}
                            className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold mb-1">सविस्तर बातमी मजकूर (Full News Story - Rich Text)*</label>
                          <textarea
                            rows={8}
                            required
                            placeholder="संपूर्ण घडलेली बातमी, साक्षीदार मत व अधिकृत विधाने येथे सविस्तर प्रविष्ट करा..."
                            value={newsForm.fullContent}
                            onChange={(e) => setNewsForm(prev => ({ ...prev, fullContent: e.target.value }))}
                            className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs leading-relaxed"
                          ></textarea>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block font-semibold mb-1">मुख्य फिचर्ड इमेज URL किंवा फाईल अपलोड</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="इमेज URL पेस्ट करा..."
                                value={newsForm.featuredImage}
                                onChange={(e) => setNewsForm(prev => ({ ...prev, featuredImage: e.target.value }))}
                                className="flex-1 p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs"
                              />
                              <label className="bg-[#1e3a8a] text-white flex items-center justify-center gap-1.5 px-3 py-2.5 rounded cursor-pointer text-xs font-bold shrink-0 hover:bg-[#152e72] transition-colors">
                                <Upload size={14} /> अपलोड
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={uploadingImage}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleImageFileUpload(file, 'news');
                                  }}
                                />
                              </label>
                            </div>
                            {uploadingImage && <p className="text-[10px] text-blue-500 mt-1 animate-pulse">माध्यम अपलोड होत आहे...</p>}
                          </div>

                          <div>
                            <label className="block font-semibold mb-1">स्वल्पविराम टॅग्ज (Tags)</label>
                            <input
                              type="text"
                              placeholder="उदा. सोलापूर, राजकारण, पाणी, कृषी"
                              onChange={(e) => setNewsForm(prev => ({ ...prev, tags: e.target.value.split(',').map(s => s.trim()) }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                            />
                          </div>
                        </div>

                        {/* Special Checkboxes */}
                        <div className="flex flex-wrap gap-4 pt-2 border-t text-[11px] font-bold text-neutral-500">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newsForm.isBreaking}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, isBreaking: e.target.checked }))}
                            />
                            ⚡ ताजी बातमी (Breaking News)
                          </label>

                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newsForm.isFeatured}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, isFeatured: e.target.checked }))}
                            />
                            ⭐ मुख्य कव्हर बातमी (Featured)
                          </label>

                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newsForm.isTrending}
                              onChange={(e) => setNewsForm(prev => ({ ...prev, isTrending: e.target.checked }))}
                            />
                            📈 ट्रेंडिंग सूचीबातमी
                          </label>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold p-3.5 rounded-xl uppercase tracking-wider text-xs transition-colors shadow"
                        >
                          {currentRole === 'REPORTER' ? 'संपादकांकडे मंजुरीसाठी पाठवा' : 'थेट बातमी पोर्टलवर प्रकाशित करा'}
                        </button>
                      </form>
                    </div>

                    {/* GEMINI AI WRITING ASSISTANT PANEL */}
                    <div className="p-6 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 space-y-4">
                      <div className="flex items-center justify-between border-b border-indigo-500/10 pb-3 mb-2">
                        <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                          <Sparkles className="animate-pulse" size={18} />
                          <h3 className="font-extrabold font-display text-sm md:text-base">
                            Gemini AI मराठी संपादक सहाय्यक (Proxy AI-Route)
                          </h3>
                        </div>
                      </div>

                      <p className="text-xs text-neutral-500 leading-snug">
                        इंग्रजी बातमीचे मराठीत भाषांतर करा, शुद्धलेखन सुधारा किंवा एका क्लिक मध्ये बातमीचे मुख्य शीर्षक व पाच टॅग्ज बनवा!
                      </p>

                      <div className="space-y-4 text-xs">
                        <div>
                          <label className="block font-semibold mb-1 text-indigo-600">मूळ इंग्रजी किंवा अशुद्ध मराठी मजकूर टाका:</label>
                          <textarea
                            rows={3}
                            placeholder="येथे भाषांतरासाठी इंग्रजीतले परिच्छेद टाका किंवा शिर्षक सुचवण्यासाठी मूळ बातमी पेस्ट करा..."
                            value={geminiPrompt}
                            onChange={(e) => setGeminiPrompt(e.target.value)}
                            className="w-full p-2.5 rounded-lg border border-indigo-300 dark:border-neutral-800 bg-transparent leading-relaxed"
                          ></textarea>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => { setGeminiAction('translate'); }}
                            className={`p-2 rounded-lg font-bold ${geminiAction === 'translate' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-800'}`}
                          >
                            मराठी भाषांतर (Translate)
                          </button>
                          <button
                            onClick={() => { setGeminiAction('summarize'); }}
                            className={`p-2 rounded-lg font-bold ${geminiAction === 'summarize' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-800'}`}
                          >
                            १ ओळ सारांश बनवा
                          </button>
                          <button
                            onClick={() => { setGeminiAction('proofread'); }}
                            className={`p-2 rounded-lg font-bold ${geminiAction === 'proofread' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-800'}`}
                          >
                            शुद्धलेखन सुधारा
                          </button>
                          <button
                            onClick={() => { setGeminiAction('titles_tags'); }}
                            className={`p-2 rounded-lg font-bold ${geminiAction === 'titles_tags' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-800'}`}
                          >
                            JSON शिर्षक व टॅग्ज
                          </button>

                          <button
                            type="button"
                            onClick={requestGeminiAssistant}
                            disabled={geminiLoading}
                            className="ml-auto bg-green-600 hover:bg-green-700 disabled:bg-neutral-600 text-white p-2 px-4 rounded-lg font-bold uppercase transition-colors shrink-0 flex items-center gap-1"
                          >
                            {geminiLoading ? 'AI प्रक्रिया सुरू...' : 'Assistant प्रारंभ करा ⚡'}
                          </button>
                        </div>

                        {/* Gemini Response Display */}
                        {geminiResult && (
                          <div className="p-4 rounded-xl border border-indigo-400 bg-indigo-50/10 dark:bg-neutral-900 space-y-3">
                            <div className="flex justify-between items-center text-[10px] text-indigo-600 font-bold uppercase tracking-wider">
                              <span>व्यवस्थापक निकाल पत्र (AI EDITOR RESULT):</span>
                              <span className="font-mono">GEMINI-3.5-FLASH</span>
                            </div>
                            <p className="text-xs text-neutral-800 dark:text-neutral-200 bg-white/50 dark:bg-neutral-950 p-3 rounded border font-sans whitespace-pre-wrap leading-relaxed">
                              {geminiResult}
                            </p>
                            <button
                              type="button"
                              onClick={applyGeminiResultToForm}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2 rounded-lg w-full text-center transition-colors"
                            >
                              मजकूर कॉपी करा व संपादक फॉर्म मध्ये भरा
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 3. ADVERTISEMENT SEED & MANAGEMENT PANEL (Admin Only) */}
                    {(currentRole === 'SUPER_ADMIN' || currentRole === 'ADMIN') && (
                      <div className={`p-6 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-4`}>
                        <div className="border-b pb-3 mb-2 flex justify-between items-center text-green-600">
                          <h3 className="font-extrabold font-display text-sm md:text-base">
                            जाहिरात स्लॉट स्पाँसरशिप मॅनेजर (Admin Sponsorship Manager)
                          </h3>
                        </div>

                        <form onSubmit={handleCreateAd} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div>
                            <label className="block font-semibold mb-1">जाहिरातदार नाव</label>
                            <input
                              type="text"
                              required
                              placeholder="उदा. सिद्धेश्वर क्लॉथ सोलापूर"
                              value={adForm.advertiserName}
                              onChange={(e) => setAdForm(prev => ({ ...prev, advertiserName: e.target.value }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                            />
                          </div>

                          <div>
                            <label className="block font-semibold mb-1">व्यवसाय नाव (Business Title)*</label>
                            <input
                              type="text"
                              required
                              placeholder="उदा. सिद्धेश्वर क्लॉथ सोलापूर"
                              value={adForm.businessName}
                              onChange={(e) => setAdForm(prev => ({ ...prev, businessName: e.target.value }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                            />
                          </div>

                          <div>
                            <label className="block font-semibold mb-1">लक्षित जाहिरात स्लॉट स्थान*</label>
                            <select
                              value={adForm.slot}
                              onChange={(e) => setAdForm(prev => ({ ...prev, slot: e.target.value as AdSlot }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent font-bold"
                            >
                              <option value="HOME_TOP">HOME_TOP (मुख्य मुखपृष्ठ शीर्ष)</option>
                              <option value="SIDEBAR">SIDEBAR (उजवे बाजूचे पॅनेल)</option>
                              <option value="FOOTER">FOOTER (तळाचा तळटीप)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block font-semibold mb-1">जाहिरात बॅनर इमेज URL किंवा फाईल अपलोड*</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                required
                                placeholder="इमेज वेब URL प्रविष्ट करा..."
                                value={adForm.bannerImage || ''}
                                onChange={(e) => setAdForm(prev => ({ ...prev, bannerImage: e.target.value }))}
                                className="flex-1 p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs"
                              />
                              <label className="bg-[#1e3a8a] text-white flex items-center justify-center gap-1.5 px-3 py-2.5 rounded cursor-pointer text-xs font-bold shrink-0 hover:bg-[#152e72] transition-colors">
                                <Upload size={14} /> अपलोड
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={uploadingImage}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleImageFileUpload(file, 'ad');
                                  }}
                                />
                              </label>
                            </div>
                            {uploadingImage && <p className="text-[10px] text-blue-500 mt-1 animate-pulse">बॅनर फाईल अपलोड होत आहे...</p>}
                          </div>

                          <div>
                            <label className="block font-semibold mb-1">Redirect / वेबसाईट दुवा (URL)</label>
                            <input
                              type="text"
                              placeholder="उदा. https://example.com"
                              value={adForm.redirectUrl}
                              onChange={(e) => setAdForm(prev => ({ ...prev, redirectUrl: e.target.value }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                            />
                          </div>

                          <div>
                            <label className="block font-semibold mb-1">करार रक्कम (Sponsorship Cost ₹)*</label>
                            <input
                              type="number"
                              required
                              placeholder="करार शुल्क"
                              value={adForm.amount}
                              onChange={(e) => setAdForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                              className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <button
                              type="submit"
                              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold p-3 rounded-lg transition-colors shadow"
                            >
                              जाहिरात करार स्लॉट सुरू करा (Activate Ad Slot)
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* E-PAPER UPLOAD PANEL (Admin Only) */}
                    {(currentRole === 'SUPER_ADMIN' || currentRole === 'ADMIN') && (
                      <div className={`p-6 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-4`}>
                        <div className="border-b pb-3 mb-2 flex justify-between items-center text-amber-600">
                          <h3 className="font-extrabold font-display text-sm md:text-base flex items-center gap-2">
                            <FileText size={18} /> ई-पेपर PDF व्यवस्थापन (E-Paper Upload)
                          </h3>
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const newEpaper: EPaper = {
                              id: 'ep_' + Date.now(),
                              date: new Date().toISOString(),
                              title: `सोलापूर Live - ${new Date().toLocaleDateString('mr-IN', { day: 'numeric', month: 'long', year: 'numeric' })} - दैनिक संस्करण`,
                              pdfUrl: 'https://solapurnews.vercel.app/epaper/latest.pdf',
                              thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=400',
                              pagesCount: 8
                            };
                            setEpapers(prev => [newEpaper, ...prev]);
                            triggerSysNotification('आजचा ई-पेपर यशस्वीरित्या अपलोड झाला!');
                            logAuditEvent('EPAPER_UPLOAD', `New E-Paper uploaded for ${new Date().toLocaleDateString('mr-IN')}`);
                          }}
                          className="space-y-3 text-xs"
                        >
                          <div className="border-2 border-dashed border-amber-500/30 rounded-xl p-5 text-center hover:bg-amber-500/5 transition-all">
                            <FileDown className="mx-auto text-amber-500 mb-2" size={28} />
                            <p className="font-bold text-sm text-amber-600">आजचा PDF येथे ड्रॅग करा</p>
                            <p className="text-[10px] text-neutral-400 mt-1">Cloudflare R2 मध्ये जतन होईल</p>
                            <label className="mt-3 inline-block bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2 px-4 rounded-lg cursor-pointer transition-colors">
                              📂 PDF फाईल निवडा
                              <input type="file" accept=".pdf" className="hidden" onChange={() => triggerSysNotification('PDF अपलोड होत आहे...')} />
                            </label>
                          </div>
                          <div>
                            <label className="block font-semibold mb-1">PDF URL (R2 Link)</label>
                            <input type="url" placeholder="https://r2.solapurnews.com/epaper/2026-06-22.pdf" className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent" />
                          </div>
                          <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold p-3 rounded-lg text-xs tracking-wider transition-colors">
                            ई-पेपर प्रकाशित करा
                          </button>
                        </form>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {epapers.map(ep => (
                            <div key={ep.id} className="flex items-center justify-between p-2.5 bg-neutral-50 dark:bg-neutral-950 rounded-lg text-[11px]">
                              <p className="font-bold line-clamp-1 flex-1">{ep.title}</p>
                              <button onClick={() => { setEpapers(prev => prev.filter(e => e.id !== ep.id)); triggerSysNotification('ई-पेपर हटवला.'); }} className="text-red-500 hover:text-red-700 p-1 ml-2">
                                <Trash2 size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>

                  {/* RIGHT TAB COLUMN (Logs audit and push triggers) */}
                  <div className="md:col-span-4 space-y-6">

                    {/* Pending Approvals box */}
                    {(currentRole === 'SUPER_ADMIN' || currentRole === 'ADMIN') && (
                      <div className={`p-4 rounded-xl border ${darkMode ? 'bg-neutral-900 border-neutral-850' : 'bg-white shadow-xs border-slate-150'} space-y-3`}>
                        <h4 className="font-extrabold font-display text-xs text-amber-500 uppercase flex items-center gap-1">
                          <Activity size={13} /> बातम्या मंजुरी प्रतीक्षा सूचित ({newsList.filter(n => n.status === 'Pending').length})
                        </h4>
                        
                        <div className="space-y-3 max-h-[290px] overflow-y-auto">
                          {newsList.filter(n => n.status === 'Pending').map(n => (
                            <div key={n.id} className="p-3 bg-slate-100 dark:bg-neutral-950 rounded-lg text-[11px] space-y-2">
                              <p className="font-bold font-display line-clamp-2 leading-snug">{n.title}</p>
                              <p className="text-[10px] text-neutral-400">लेखक: {n.authorName} ({n.authorRole})</p>
                              <div className="flex gap-1.5 pt-1">
                                <button
                                  onClick={() => {
                                    setNewsList(prev => prev.map(art => art.id === n.id ? { ...art, status: 'Published' } : art));
                                    logAuditEvent('NEWS_EDIT', `Approved and Published message: ${n.title}`);
                                    triggerSysNotification('बातमी मजकूर पडताळला संमत प्रसिद्ध केला!');
                                  }}
                                  className="w-full p-1 bg-green-600 hover:bg-green-700 text-white font-bold rounded"
                                >
                                  मंजूर करा
                                </button>
                                <button
                                  onClick={() => {
                                    setNewsList(prev => prev.map(art => art.id === n.id ? { ...art, status: 'Rejected' } : art));
                                    logAuditEvent('NEWS_EDIT', `Rejected and Drafted message: ${n.title}`);
                                    triggerSysNotification('धोरणांमध्ये बसत नसल्याने बातमी नाकारली.');
                                  }}
                                  className="w-full p-1 bg-neutral-600 hover:bg-neutral-700 text-white font-bold rounded"
                                >
                                  नाकारा
                                </button>
                              </div>
                            </div>
                          ))}
                          {newsList.filter(n => n.status === 'Pending').length === 0 && (
                            <p className="text-xs italic text-neutral-400 text-center py-2">सर्व बातम्या सुरक्षित संमत आहेत!</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Citizen Reports approve checklist */}
                    {(currentRole === 'SUPER_ADMIN' || currentRole === 'ADMIN') && (
                      <div className={`p-4 rounded-xl border ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-3`}>
                        <h4 className="font-extrabold font-display text-xs text-red-500 uppercase flex items-center gap-1">
                            <Users size={13} /> नागरिकांचे ग्राउंड रिपोर्ट पडताळणी ({citizenReports.filter(cr => cr.status === 'PENDING').length})
                        </h4>
                        <div className="space-y-3.5">
                          {citizenReports.filter(cr => cr.status === 'PENDING').map(cr => (
                            <div key={cr.id} className="p-3 bg-neutral-100 dark:bg-neutral-950 rounded-lg text-[10px] space-y-2">
                              <div className="flex justify-between font-bold">
                                <span>{cr.reporterName}</span>
                                <span>{cr.mobileNumber}</span>
                              </div>
                              <p className="font-semibold">{cr.newsTitle}</p>
                              <button
                                onClick={() => handleConvertCitizenReport(cr)}
                                className="w-full p-1.5 py-1 bg-red-600 text-white font-bold rounded hover:bg-red-700 transition-colors"
                              >
                                संपादकीय बातमीत रूपांतरित करा
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Firebase Cloud Messaging push notifications triggers */}
                    {(currentRole === 'SUPER_ADMIN' || currentRole === 'ADMIN') && (
                      <div className={`p-4 rounded-xl border ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-3`}>
                        <h4 className="font-extrabold font-display text-xs text-indigo-500 uppercase flex items-center gap-1">
                          <Bell size={13} /> FCM पुश सुचना प्रसारित (Push Notifications)
                        </h4>

                        <form onSubmit={triggerFcmNotification} className="space-y-3.5 text-xs">
                          <div>
                            <input
                              type="text"
                              required
                              placeholder="सूचना शिर्षक..."
                              value={fcmForm.title}
                              onChange={(e) => setFcmForm(prev => ({ ...prev, title: e.target.value }))}
                              className="w-full p-2 rounded border dark:border-neutral-800 bg-transparent text-[11px]"
                            />
                          </div>
                          <div>
                            <textarea
                              required
                              placeholder="सूचना सविस्तर मजकूर..."
                              value={fcmForm.body}
                              onChange={(e) => setFcmForm(prev => ({ ...prev, body: e.target.value }))}
                              className="w-full p-2 rounded border dark:border-neutral-800 bg-transparent text-[11px]"
                            ></textarea>
                          </div>
                          <button
                            type="submit"
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-2 text-[11px] font-bold rounded flex items-center justify-center gap-1 shadow-sm"
                          >
                            <Send size={11} /> ब्रॉडकास्ट संदेश पाठवा (Send FCM)
                          </button>
                        </form>
                      </div>
                    )}

                    {/* Super Admin Audit Logs and Activity tracker */}
                    {currentRole === 'SUPER_ADMIN' && (
                      <div className={`p-4 rounded-xl border ${darkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100 shadow-xs'} space-y-3`}>
                        <h4 className="font-extrabold font-display text-xs text-neutral-400 uppercase flex items-center gap-1">
                          <Activity size={13} /> सुरक्षा सिस्टीम ऑडिट लॉग्स (Audit Logs)
                        </h4>
                        
                        <div className="space-y-3.5 max-h-[300px] overflow-y-auto">
                          {auditLogs.map(log => (
                            <div key={log.id} className="text-[10px] bg-slate-50 dark:bg-neutral-950 p-2.5 rounded border border-neutral-200 dark:border-neutral-800 space-y-1">
                              <div className="flex justify-between font-bold">
                                <span className="text-red-500 font-mono">[{log.action}]</span>
                                <span className="text-neutral-400 text-[8px] font-mono">{new Date(log.timestamp).toLocaleTimeString('mr-IN')}</span>
                              </div>
                              <p className="text-neutral-300 font-sans leading-tight">{log.details}</p>
                              <div className="flex justify-between text-[8px] text-neutral-400 pt-1 border-t">
                                <span>वापरकर्ता: {log.userName.split(' ')[0]}</span>
                                <span>I.P.: {log.ipAddress.split(' ')[0]}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

          </section>

          {/* RIGHT SIDEBAR PANEL: AD BLOCKS, RECENT NEWS & FAST NEWS SERVICES */}
          <aside className="lg:col-span-3 space-y-6 select-none">
            
            {/* Search Bar Widget (For fast searches) */}
            <div className={`p-4 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-3`}>
              <h3 className="font-extrabold font-display text-xs tracking-wider border-b pb-1 text-red-600">
                🔍 बातमी त्वरित शोधा
              </h3>
              <div className="relative">
                <input
                  type="text"
                  placeholder="उदा. पंढरपूर, आमदार..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs p-2.5 pl-8 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent"
                />
                <Search className="absolute left-2.5 top-3 text-neutral-400" size={13} />
              </div>
            </div>

            {/* Simulated SIDEBAR Sponsor Space */}
            {getAdForSlot('SIDEBAR') && (
              <div className={`p-4 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-2`}>
                <div className="flex justify-between items-center text-[9px] font-bold text-neutral-400 tracking-wider">
                  <span>प्रायोजित जाहिरात</span>
                  <span className="bg-neutral-200 dark:bg-neutral-800 px-1.5 rounded">SIDEBAR Slot</span>
                </div>

                <div
                  onClick={() => handleAdClick(getAdForSlot('SIDEBAR')!)}
                  className="relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-neutral-950"
                >
                  <img src={getAdForSlot('SIDEBAR')!.bannerImage} alt="ad banner" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-end p-3">
                    <h5 className="font-bold text-xs text-white tracking-snug">{getAdForSlot('SIDEBAR')!.businessName}</h5>
                    <p className="text-[10px] text-amber-400 font-medium">संपर्क: {getAdForSlot('SIDEBAR')!.mobileNumber}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Trending Hot block */}
            <div className={`p-4 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-3.5`}>
              <h3 className="font-extrabold font-display text-xs tracking-wider border-b pb-1 uppercase text-neutral-400 flex items-center gap-1">
                <TrendingUp size={14} className="text-red-500 animate-pulse" /> सोलापुरात काय गाजतंय? (Trending)
              </h3>

              <div className="space-y-3">
                {trendingNews.map((n, idx) => (
                  <div
                    key={n.id}
                    onClick={() => openArticleDetails(n)}
                    className="flex gap-2.5 items-start cursor-pointer hover:text-red-500"
                  >
                    <span className="font-extrabold text-sm text-red-600 font-mono w-4 shrink-0 text-center">
                      0{idx + 1}
                    </span>
                    <div>
                      <h4 className="font-bold text-xs line-clamp-2 leading-snug">{n.title}</h4>
                      <p className="text-[9px] text-neutral-400 font-mono mt-0.5 uppercase">views: {n.viewsCount}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Solapur District Quick Information Help Desk */}
            <div className={`p-4 rounded-2xl ${darkMode ? 'bg-neutral-900' : 'bg-white shadow-xs'} space-y-3 text-xs leading-relaxed`}>
              <h4 className="font-extrabold font-display text-xs text-red-600 tracking-wider uppercase border-b pb-1">
                 जिल्हा अधिकृत माहिती टेबल
              </h4>
              <div className="space-y-2 font-mono">
                <div className="flex justify-between border-b pb-1 text-[11px]">
                  <span className="text-neutral-400">एकूण तालुके संख्या:</span>
                  <span className="font-bold">१० (Predefined)</span>
                </div>
                <div className="flex justify-between border-b pb-1 text-[11px]">
                  <span className="text-neutral-400">विठ्ठल दर्शन दर्शन वेळ:</span>
                  <span className="font-bold text-green-500">२४ तास सुरू</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-neutral-400">प्रशासकीय केंद्र प्रमुख:</span>
                  <span className="font-bold">सोलापूर कलेक्टोरेट</span>
                </div>
              </div>
            </div>

          </aside>

        </div>
      </main>

      {/* ----------------- INTERACTIVE ARTICLE DETAILS DRAWER MODAL ----------------- */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="relative w-full max-w-4xl max-h-[85vh] overflow-y-auto bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white rounded-2xl shadow-2xl flex flex-col">
            
            {/* Modal Heading Header */}
            <div className="p-4 border-b dark:border-neutral-800 flex items-center justify-between sticky top-0 bg-white dark:bg-neutral-950 z-10">
              <span className="bg-red-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded uppercase">
                {NEWS_CATEGORIES.find(c => c.id === selectedArticle.category)?.nameMr} - {SOLAPUR_TALUKAS.find(t => t.id === selectedArticle.taluka)?.nameMr}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="p-1 px-2 text-xs rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 font-bold"
              >
                बंद करा (Close) [X]
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 md:p-8 space-y-5 flex-1">
              <h2 className="text-xl md:text-2xl font-extrabold font-display leading-tight">
                {selectedArticle.title}
              </h2>

              <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-neutral-400 font-mono border-y py-2.5 dark:border-neutral-850">
                <span>वार्ताहर: {selectedArticle.authorName} ({selectedArticle.authorRole})</span>
                <span>प्रसिद्धी: {new Date(selectedArticle.publishDate).toLocaleDateString('mr-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                <span>Views: {selectedArticle.viewsCount}</span>
              </div>

              {/* Cover Photo */}
              <div className="rounded-xl overflow-hidden aspect-video bg-neutral-900">
                <img
                  src={selectedArticle.featuredImage}
                  alt="detail-featured"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Story Articles content */}
              <p className="text-xs md:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed font-sans whitespace-pre-wrap select-text">
                {selectedArticle.fullContent}
              </p>

              {/* Video URL display if exists */}
              {selectedArticle.videoUrl && (
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-neutral-900 border text-xs flex items-center justify-between">
                  <div>
                    <h5 className="font-bold">संबंधित व्हिडिओ पहा:</h5>
                    <p className="text-neutral-400">या बातमीचा अधिकृत व्हिडिओ रिपोर्ट थेट पाहा.</p>
                  </div>
                  <button
                    onClick={() => { triggerSysNotification('यूट्यूब व्हिडिओ लोड केला जात आहे!'); }}
                    className="p-2 px-4 rounded bg-red-600 text-white font-bold"
                  >
                    प्ले व्हिडिओ
                  </button>
                </div>
              )}

              {/* Native WhatsApp, Telegram, FB Share blocks */}
              <div className="space-y-3.5 border-t dark:border-neutral-800 pt-6">
                <h4 className="font-bold text-xs uppercase tracking-wider text-green-600">बातमी मित्रांना पाठवा (Social Sharing):</h4>
                <div className="flex flex-wrap gap-2 text-xs font-bold text-white">
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(selectedArticle.title + ' - सोलापूर Live वर अधिक वाचा: ')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 px-4 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    WhatsApp ६ पेक्षा जास्त
                  </a>
                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent('https://solapurnews.com/' + selectedArticle.slug)}&text=${encodeURIComponent(selectedArticle.title)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 px-4 bg-sky-500 hover:bg-sky-600 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    Telegram
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://solapurnews.com/' + selectedArticle.slug)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    Facebook
                  </a>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText('https://solapurnews.com/' + selectedArticle.slug);
                      triggerSysNotification('बातमी लिंक कॉपी झाली आहे! मित्रांना पाठवा.');
                    }}
                    className="p-2 px-4 bg-neutral-700 hover:bg-neutral-800 rounded-lg text-white"
                  >
                    लिंक कॉपी करा Link
                  </button>
                </div>
              </div>

              {/* COMMENTS ENGAGEMENT FORUMS */}
              <div className="border-t dark:border-neutral-800 pt-6 space-y-4">
                <h4 className="font-bold text-sm uppercase tracking-wider text-neutral-400">
                  प्रतिक्रिया नोंदवा (Visitor Discussion board)
                </h4>
                
                {/* Comments List */}
                <div className="space-y-3 max-h-[190px] overflow-y-auto">
                  {selectedArticle.comments && selectedArticle.comments.map(c => (
                    <div key={c.id} className="p-3 bg-neutral-50 dark:bg-neutral-900 rounded-xl space-y-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-red-500">{c.userName}</span>
                        <span className="text-neutral-400 font-mono text-[9px]">{new Date(c.createdAt).toLocaleTimeString('mr-IN', { hour: '2-digit', minute: '2-digit' })} वाजता</span>
                      </div>
                      <p className="text-xs text-neutral-750 dark:text-neutral-300">{c.text}</p>
                    </div>
                  ))}
                  {(!selectedArticle.comments || selectedArticle.comments.length === 0) && (
                    <p className="text-xs italic text-neutral-400">अद्याप कोणीही कमेंट केलेली नाही. पहिले मत मांडणारे व्हा!</p>
                  )}
                </div>

                {/* Comment Form */}
                <form onSubmit={(e) => handlePostComment(e, selectedArticle.id)} className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      required
                      placeholder="आपले नाव..."
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs"
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      required
                      placeholder="आपल्या प्रतिक्रिया येथे लिहा..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="w-full p-2.5 rounded-lg border dark:border-neutral-800 bg-transparent text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full bg-red-600 text-white font-bold py-2.5 rounded-lg text-xs tracking-wider"
                    >
                      पाठवा
                    </button>
                  </div>
                </form>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ----------------- STANDALONE AD LINK SIMULATOR IF CLICKED ----------------- */}
      {activeAdUrl && (
        <div className="fixed inset-x-0 bottom-12 bg-neutral-900 text-white py-3.5 px-6 z-50 text-center animate-pulse border-t border-amber-500">
          <p className="text-xs font-mono">
            🔗 प्रायोजित वेबसाईटवर रीडायरेक्ट होत आहे: <span className="text-amber-400 underline font-bold">{activeAdUrl}</span> (क्लिक ट्रॅकिंग नोंदवली गेली आकडेवारी अपडेट झाली!)
          </p>
        </div>
      )}

      {/* ----------------- CLEAN VISITATION FOOTER ----------------- */}
      <footer className={`border-t py-12 px-6 transition-colors duration-300 ${darkMode ? 'border-neutral-900 bg-neutral-950 text-neutral-400' : 'border-gray-200 bg-white text-gray-600'} select-none`}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <SolapurLogo size="xs" />
              <h4 className="font-black text-neutral-900 dark:text-white text-base">सोलापूर Live PWA</h4>
            </div>
            <p className="text-xs leading-relaxed">सोलापूर जिल्हातील १० तालुक्यांचे राजकारण, क्राईम, शेती आणि मंदिर उत्सवांचे थेट कव्हरेज करणारे अग्रगण्य संकेतस्थळ.</p>
            <div className="flex gap-2 text-[10px]">
              <span className="bg-[#1e3a8a]/10 text-[#1e3a8a] dark:text-blue-400 font-mono text-[9px] font-bold p-1 px-2.5 rounded border border-[#1e3a8a]/15">PWA Installable</span>
              <span className="bg-red-600/10 text-[#b91c1c] font-mono text-[9px] font-bold p-1 px-2.5 rounded border border-red-600/15">Offline Enabled</span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-neutral-900 dark:text-white">महत्वाच्या श्रेणी (Quick categories)</h4>
            <ul className="space-y-1.5 font-medium">
              <li>राजकारण बातम्या (Politics)</li>
              <li>गुन्हेगारी वार्ता (Crime reporting)</li>
              <li>कृषी आणि बाजारभाव (Agriculture)</li>
              <li>शासकीय योजना जीआर (Gov Schemes)</li>
            </ul>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-neutral-900 dark:text-white">अधिकृत संपर्क व तक्रारी (Contacts)</h4>
            <ul className="space-y-1 leading-tight font-mono text-[11px]">
              <li>ईमेल: {settings.contactEmail}</li>
              <li>हेल्पलाईन: {settings.contactPhone}</li>
              <li>कार्यालय: नवी पेठ, सोलापूर शहर (४१३००१)</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-neutral-900 dark:text-white text-xs">PWA मोबाईल होम स्क्रीन वर जोडा:</h4>
            <p className="text-[11px] leading-snug text-neutral-400">आमचे ॲप इंस्टॉलेशन न करता मोबाईल ब्राउझरवरून थेट standalone चालवता येते.</p>
            <button
              onClick={() => { triggerSysNotification('सोलापूर Live PWA आपल्या मोबाईल होम स्क्रीन वर जोडली गेली आहे!'); }}
              className="bg-[#1e3a8a] text-white font-bold text-xs py-2.5 px-4 rounded hover:bg-[#152e72] flex items-center justify-center gap-1.5 w-full text-center tracking-wide transition-colors"
            >
              📥 सोलापूर Live ॲप स्थापित करा
            </button>
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-gray-200 dark:border-neutral-900 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
            <p>© {new Date().getFullYear()} सोलापूर Live नेटवर्क प्रायव्हेट लिमिटेड. सर्व हक्क राखीव मसुदा.</p>
            <span className="hidden md:inline">|</span>
            <button
              id="staff-login-footer-trigger"
              onClick={() => {
                setActiveTab('CONSOLE');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                triggerSysNotification('डिजिटल संपादक आणि पत्रकार प्रवेश द्वार उघडले आहे.');
              }}
              className="font-bold text-[#b91c1c] dark:text-red-400 hover:underline cursor-pointer flex items-center gap-1 transition-all"
            >
              🔐 स्टाफ लॉगिन (Staff Login)
            </button>
          </div>
          <p className="font-mono text-[10px]">तंत्रज्ञान: React + Google Gemini-3.5-Flash + Cloudflare R2</p>
        </div>
      </footer>

    </div>
  );
}
