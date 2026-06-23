/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NewsArticle, Advertisement, PhotoAlbum, VideoItem, EPaper, CitizenReport, PortalSettings, AuditLog } from './types';

// Pre-populated local Solapur News in authentic Marathi
export const INITIAL_NEWS: NewsArticle[] = [
  {
    id: 'n1',
    title: 'पंढरपूर आषाढी एकादशी निमित्त विशेष तयारी पूर्ण; विठ्ठल मंदिराला आकर्षक विद्युत रोषणाई',
    slug: 'pandharpur-ashadhi-ekadashi-vitthal-temple-decorations',
    shortDescription: 'पंढरपूर येथे होणाऱ्या आषाढी यात्रेसाठी प्रशासनाकडून जय्यत तयारी करण्यात आली असून श्री विठ्ठल-रुक्मिणी मंदिराला सुंदर फुलांची सजावट व रोषणाई करण्यात आली आहे.',
    fullContent: 'सोलापूर जिल्ह्यातील ऐतिहासिक आणि धार्मिक केंद्र असलेल्या पंढरपूर येथील आषाढी एकादशी सोहळ्याची तयारी आता अंतिम टप्प्यात आली आहे. विठ्ठल-रुक्मिणी मंदिराला आकर्षक विद्युत रोषणाई करण्यात आली असून संपूर्ण शहर दिव्यांच्या लखलखाटाने उजळून निघाले आहे. \n\nयंदा लाखो वारकऱ्यांच्या आगमनाची शक्यता लक्षात घेता जिल्हा प्रशासनाने ६०० हून अधिक फिरते शौचालय, पाण्याचे टँकर्स आणि तात्पुरत्या आरोग्य केंद्रांची उभारणी केली आहे. जिल्हाधिकारी आणि पोलिस अधीक्षकांनी स्वतः सुरक्षा व्यवस्थेची पाहणी केली असून संपूर्ण मंदिर परिसर सीसीटीव्ही कॅमेऱ्यांच्या निगराणीखाली असणार आहे. तसेच विठ्ठलाचे दर्शन सुलभ व्हावे यासाठी दर्शन दर्शन रांगेत वातानुकुलित यंत्रणा आणि शेडची उत्तम व्यवस्था करण्यात आली आहे.',
    featuredImage: 'https://images.unsplash.com/photo-1627894157143-69dd305df620?auto=format&fit=crop&q=80&w=800',
    videoUrl: 'https://www.youtube.com/watch?v=mock1',
    category: 'local',
    taluka: 'pandharpur',
    tags: ['पंढरपूर', 'आषाढी एकादशी', 'विठ्ठल मंदिर', 'सोलापूर उत्सव'],
    isBreaking: true,
    isFeatured: true,
    isTrending: true,
    publishDate: '2026-06-21T08:00:00Z',
    status: 'Published',
    authorId: 'r1',
    authorName: 'ज्ञानेश्वर महाराज',
    authorRole: 'REPORTER',
    viewsCount: 1450,
    sharesCount: 380,
    likesCount: 520,
    comments: [
      { id: 'c1', userName: 'राम पाटील', text: 'माऊलींचे दर्शन फार सुरेख दिसत आहे! जय हरी विठ्ठल!', createdAt: '2026-06-21T08:15:00Z' },
      { id: 'c2', userName: 'अमित साळुंखे', text: 'प्रशासनाने सुरक्षेची चांगली खबरदारी घेतली आहे.', createdAt: '2026-06-21T09:00:00Z' }
    ],
    seoTitle: 'Pandharpur Ashadhi Ekadashi preparations complete - Solapur News',
    seoDescription: 'Ashadhi Ekadashi festival details: Vitthal Temple decorated beautifully, security measures tightened for lakhs of devotees.',
    metaKeywords: ['Pandharpur', 'Vitthal Mandir', 'Ashadhi Ekadashi 2026', 'Solapur News']
  },
  {
    id: 'n2',
    title: 'सोलापूर सिद्धेश्वर सहकारी साखर कारखाना गळीत हंगामात अग्रस्थानी; शेतकऱ्यांना बोनस जाहीर',
    slug: 'solapur-siddheshwar-sugar-factory-bonus-announce',
    shortDescription: 'सिद्धेश्वर सहकारी साखर कारखान्याने यंदाच्या हंगामात उच्चांकी गाळप केले असून शेतकऱ्यांसाठी टन मागे विशेष बोनस रक्कम घोषित केली आहे.',
    fullContent: 'सोलापूर जिल्ह्यातील अग्रगण्य सिद्धेश्वर सहकारी साखर कारखान्याने यंदाच्या गळीत हंगामात उत्कृष्ट कामगिरी नोंदवली आहे. चेअरमन यांनी पत्रकार परिषदेत माहिती दिली की, कारखान्याने निश्चित केलेले गाळपाचे उद्दिष्ट वेळेत पूर्ण केले असून साखर उताराही सरासरी ११.५% राहिला आहे. \n\nया यशाचे श्रेय सभासद शेतकऱ्यांना आणि कामगारांच्या मेहनतीला देत कारखान्याने प्रति टन १०० रुपये अतिरिक्त बोनस देण्याचे जाहीर केले आहे. ही रक्कम थेट शेतकऱ्यांच्या बँक खात्यात जमा होणार आहे. यामुळे जिल्ह्यातील हजारो ऊस उत्पादक शेतकऱ्यांमध्ये आनंदाचे वातावरण पसरले आहे.',
    featuredImage: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=800',
    category: 'agriculture',
    taluka: 'solapur_city',
    tags: ['साखर कारखाना', 'ऊस उत्पादक', 'शेतकरी मदत', 'सोलापूर कृषी'],
    isBreaking: false,
    isFeatured: true,
    isTrending: false,
    publishDate: '2026-06-20T11:30:00Z',
    status: 'Published',
    authorId: 'r2',
    authorName: 'बाळासाहेब शिंदे',
    authorRole: 'REPORTER',
    viewsCount: 920,
    sharesCount: 145,
    likesCount: 210,
    comments: [],
    seoTitle: 'Siddheshwar Sugar Factory bonus announce Solapur - Solapur News',
    seoDescription: 'Solapur sugar factory sets record crushing output and announces additional sugar cane bonus for local farmers.',
    metaKeywords: ['Siddheshwar Factory', 'Solapur Agriculture', 'Sugar Cane Bonus', 'Marathi News']
  },
  {
    id: 'n3',
    title: 'अक्कलकोट स्वामी समर्थ महाराज मंदिर परिसरात स्वच्छता मोहीम; स्थानिक तरुणांचा उत्स्फूर्त सहभाग',
    slug: 'akkalkot-swami-samarth-temple-youth-cleanliness-drive',
    shortDescription: 'अक्कलकोट येथील मुख्य स्वामी समर्थ महाराज मंदिर आणि आसपासच्या परिसरात विविध सामाजिक संघटनांच्या वतीने भव्य स्वच्छता मोहीम राबवण्यात आली.',
    fullContent: 'अक्कलकोट श्री स्वामी समर्थ महाराज मंदिर परिसरात शहराचे सौंदर्य आणि धार्मिक पावित्र्य टिकवण्यासाठी स्थानिक तरुण आणि सेवाभावी संस्थांनी एकत्र येत प्लास्टिक मुक्ती व स्वच्छता मोहीम हाती घेतली. \n\nरविवार दिनांक २१ जून रोजी सकाळी ६ वाजता या मोहिमेची सुरुवात झाली. सुमारे ३०० हून अधिक सेवाभावी कार्यकर्त्यांनी मंदिर परिसर, बस स्थानक मैदान आणि पालखी मार्ग पूर्णपणे झाडून स्वच्छ केला. मोहिमे दरम्यान मिळालेला कचरा ओला व सुका अशा स्वरूपात वर्गीकरण करून पालिकेच्या घंटागाडी कडे सुपूर्द करण्यात आला. मंदिरात दर्शनासाठी येणाऱ्या भाविकांनाही प्लास्टिक पिशव्या न वापरण्याचे आवाहन यावेळी करण्यात आले.',
    featuredImage: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800',
    category: 'local',
    taluka: 'akkalkot',
    tags: ['अक्कलकोट', 'स्वामी समर्थ', 'स्वच्छता मोहीम', 'सामाजिक उपक्रम'],
    isBreaking: false,
    isFeatured: false,
    isTrending: true,
    publishDate: '2026-06-21T03:45:00Z',
    status: 'Published',
    authorId: 'r1',
    authorName: 'ज्ञानेश्वर महाराज',
    authorRole: 'REPORTER',
    viewsCount: 780,
    sharesCount: 95,
    likesCount: 180,
    comments: [],
    seoTitle: 'Akkalkot Swami Samarth Temple Cleanliness Campaign - Solapur News',
    seoDescription: 'Local youth groups and NGOs execute deep cleaning of Akkalkot Swami Samarth Temple premises.',
    metaKeywords: ['Akkalkot', 'Swami Samarth', 'Cleanliness Drive', 'Solapur Social news']
  },
  {
    id: 'n4',
    title: 'बार्शी तालुक्यातील जिल्हा परिषद शाळांचा कायापालट; लोकसहभागातून डिजिटल क्लासरूम्स सज्ज',
    slug: 'barshi-district-school-digitalization-peoples-contribution',
    shortDescription: 'बार्शी तालुक्‍यातील ५ प्राथमिक शाळांमध्ये गावकऱ्यांच्या योगदानातून अत्याधुनिक डिजिटल वर्गखोल्यांचे उदघाटन संपन्न झाले.',
    fullContent: 'शिक्षणाचे माहेरघर बनू पाहणाऱ्या बार्शी तालुक्यात जिल्हा परिषदेच्या प्राथमिक शाळा डिजिटल करण्यासाठी अभिनव उपक्रम राबवण्यात येत आहे. वर्गखोल्या आधुनिक प्रोजेक्टर, एलईडी स्क्रीन्स आणि ऑडिओ सिस्टीमने सज्ज करण्यात आल्या आहेत. \n\nशिक्षकांनी आणि गावकऱ्यांनी स्वयंस्फूर्तीने निधी गोळा करून २ लाखांहून अधिक रुपयांची साधने खरेदी केली. या डिजिटल प्रणालीमुळे विद्यार्थ्यांना ई-लर्निंगच्या माध्यमातून कठीण संकल्पना सोप्या पद्धतीने शिकता येतील. उदघाटन समारंभाला शिक्षणाधिकारी व ग्रामस्थ मोठ्या संख्येने उपस्थित होते. हा उपक्रम जिल्हाभरातील शाळांसाठी पथदर्शी ठरणार आहे.',
    featuredImage: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=800',
    category: 'education',
    taluka: 'barshi',
    tags: ['बार्शी', 'डिजिटल शाळा', 'शिक्षण बदल', 'लोकसहभाग'],
    isBreaking: false,
    isFeatured: false,
    isTrending: false,
    publishDate: '2026-06-19T06:20:00Z',
    status: 'Published',
    authorId: 'r2',
    authorName: 'बाळासाहेब शिंदे',
    authorRole: 'REPORTER',
    viewsCount: 620,
    sharesCount: 110,
    likesCount: 140,
    comments: [],
    seoTitle: 'Barshi school turns high-tech with digital classrooms - Solapur News',
    seoDescription: 'Rural children in Barshi to learn from high quality digital multimedia systems sponsored by village contributions.',
    metaKeywords: ['Barshi Schools', 'ZP Schools digitalization', 'Solapur education']
  },
  {
    id: 'n5',
    title: 'सोलापूर राष्ट्रीय महामार्गावर मोठे सुरक्षा ऑडिट सुरू; वाढत्या अपघातांवर नियंत्रण मिळवण्याचा प्रयत्न',
    slug: 'solapur-national-highway-safety-audit-accident-control',
    shortDescription: 'सोलापूर-पुणे महामार्गावरील ब्लॅक स्पॉट्स शोधून तेथे तत्काळ सुधारणा करण्याचे आदेश रस्ते सुरक्षा समितीने दिले आहेत.',
    fullContent: 'वाहतुकीच्या दृष्टीने अत्यंत गजबजलेल्या सोलापूर-पुणे आणि सोलापूर-हैदराबाद राष्ट्रीय महामार्गावरील अपघातांची वाढती संख्या चिंतेचा विषय ठरली आहे. याच पार्श्वभूमीवर महामार्ग पोलीस आणि सार्वजनिक बांधकाम विभागाच्या वतीने अपघातप्रवण क्षेत्रांचे (ब्लॅक स्पॉट्स) सुरक्षा ऑडिट सुरू करण्यात आले आहे. \n\nरस्त्यांचे वळण दुरुस्त करणे, रात्रीच्या वेळी चमकणारे रेडियम बेल्ट्स व सूचना फलक लावणे आणि प्रमुख थांब्यांवर गतिरोधक बसवणे यांसारख्या उपाययोजना केल्या जाणार आहेत. तसेच ओव्हरस्पीडिंग करणाऱ्या वाहनांवर दंडात्मक कारवाई करण्यासाठी फिरती पथके तैनात करण्यात आली आहेत.',
    featuredImage: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800',
    category: 'local',
    taluka: 'solapur_city',
    tags: ['महामार्ग ऑडिट', 'रस्ते सुरक्षा', 'सोलापूर हायवे', 'अपघात नियंत्रण'],
    isBreaking: true,
    isFeatured: false,
    isTrending: false,
    publishDate: '2026-06-21T02:00:00Z',
    status: 'Pending',
    authorId: 'r3',
    authorName: 'नितीन जाधव',
    authorRole: 'REPORTER',
    viewsCount: 0,
    sharesCount: 0,
    likesCount: 0,
    comments: []
  }
];

// Seed Advertisements with real accounting amounts
export const INITIAL_ADS: Advertisement[] = [
  {
    id: 'ad1',
    advertiserName: 'श्री सिद्धेश्वर ट्रॅव्हल्स',
    businessName: 'Siddheshwar Travels Solapur',
    mobileNumber: '9845612301',
    bannerImage: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=800',
    redirectUrl: 'https://example.com/travels',
    amount: 15000,
    paidAmount: 11000,
    pendingAmount: 4000,
    startDate: '2026-06-15',
    endDate: '2026-07-15',
    slot: 'HOME_TOP',
    status: 'Active',
    impressions: 4890,
    clicks: 345
  },
  {
    id: 'ad2',
    advertiserName: 'माउली कृषी केंद्र',
    businessName: 'Mauli Krushi Kendra Pandharpur',
    mobileNumber: '9123456789',
    bannerImage: 'https://images.unsplash.com/photo-1593113598332-cd59c5bc3f90?auto=format&fit=crop&q=80&w=800',
    redirectUrl: 'https://example.com/krushi',
    amount: 8000,
    paidAmount: 8000,
    pendingAmount: 0,
    startDate: '2026-06-01',
    endDate: '2026-06-30',
    slot: 'SIDEBAR',
    status: 'Active',
    impressions: 2150,
    clicks: 128
  },
  {
    id: 'ad3',
    advertiserName: 'चंदन गोल्ड ज्वेलर्स',
    businessName: 'Chandan Gold Solapur',
    mobileNumber: '9456781234',
    bannerImage: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&q=80&w=800',
    redirectUrl: 'https://example.com/jewellers',
    amount: 25000,
    paidAmount: 25000,
    pendingAmount: 0,
    startDate: '2026-05-15',
    endDate: '2026-06-15',
    slot: 'HOME_BOTTOM',
    status: 'Expired',
    impressions: 8900,
    clicks: 612
  }
];

// Photo Album Seed
export const INITIAL_ALBUMS: PhotoAlbum[] = [
  {
    id: 'album1',
    title: 'श्री विठ्ठल रुक्मिणी मंदिर आषाढी एकादशी नेत्रदीपक रंगसंगती',
    description: 'आषाढी यात्रा पूर्वी पंढरपूर मंदिरावर केलेली देखणी सजावट व पालखी सोहळा क्षणचित्रे.',
    coverImage: 'https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1609137144813-7d848601815e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1627894157143-69dd305df620?auto=format&fit=crop&q=80&w=800'
    ],
    category: 'उत्सव (Festivals)',
    createdAt: '2026-06-21T04:30:00Z'
  },
  {
    id: 'album2',
    title: 'सिद्धेश्वर मंदिर तलाव आणि सोलापूर भुईकोट किल्ला दृश्ये',
    description: 'पावसाळा सुरू होताच सोलापूरचा भुईकोट किल्ला आणि सिद्धेश्वर तलाव परिसराचे आकर्षक ड्रोन कॅमेरा फोटो.',
    coverImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=800'
    ],
    category: 'पर्यटन (Tourism)',
    createdAt: '2026-06-18T10:00:00Z'
  }
];

// Video Items Seed
export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'v1',
    title: 'सोलापूर भुईकोट किल्ला ड्रोन दर्शन - Solapur Bhuikot Fort Drone Tour',
    description: 'ऐतिहासिक सोलापूर भुईकोट किल्ल्याचे विहंगम दृश्य आणि किल्ला इतिहास थोडक्यात माहिती.',
    youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder embedded safely
    isFeatured: true,
    createdAt: '2026-06-20T12:00:00Z'
  },
  {
    id: 'v2',
    title: 'पंढरपूर चंद्रभागा नदी महाआरती विधी - Chandrabhaga River Maha Aarti',
    description: 'भाविक समुदायाने आषाढी महापर्व दिनी चंद्रभागा किनारी केलेली विठ्ठल नामस्मरणात महाआरती.',
    youtubeUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isFeatured: false,
    createdAt: '2026-06-19T14:30:00Z'
  }
];

// E-Paper PDF list (Download and Archive tracker)
export const INITIAL_EPAPERS: EPaper[] = [
  {
    id: 'ep1',
    date: '2026-06-21',
    pdfUrl: '#',
    title: 'सोलापूर Live ई-पेपर - २१ जून २०२६',
    thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=400',
    pagesCount: 8
  },
  {
    id: 'ep2',
    date: '2026-06-20',
    pdfUrl: '#',
    title: 'सोलापूर Live ई-पेपर - २० जून २०२६',
    thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=400',
    pagesCount: 8
  },
  {
    id: 'ep3',
    date: '2026-06-19',
    pdfUrl: '#',
    title: 'सोलापूर Live ई-पेपर - १९ जून २०२६',
    thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=400',
    pagesCount: 8
  }
];

// Citizen Reports
export const INITIAL_CITIZEN_REPORTS: CitizenReport[] = [
  {
    id: 'cr1',
    reporterName: 'महेश कुलकर्णी',
    mobileNumber: '9988776655',
    newsTitle: 'मंगळवेढा रस्त्यावरील तुंबलेली नवीन वाहिनी आणि ड्रेनेज समस्या; नागरिकांचे हाल',
    description: 'गेल्या दोन आठवड्यांपासून मंगळवेढा येथील शिवाजी चौक भागात मुख्य ड्रेनेज वाहिनी तुंबल्याने घाण पाणी रस्त्यावर पसरले आहे. महापालिकेकडे तक्रार करूनही कोणतीही तात्काळ उपाययोजना करण्यात आलेली नाही. डासांचे प्रमाण कमालीचे वाढले आहे.',
    images: ['https://images.unsplash.com/photo-1584467540984-749e49757657?auto=format&fit=crop&q=80&w=800'],
    status: 'PENDING',
    submittedAt: '2026-06-21T06:12:00Z'
  },
  {
    id: 'cr2',
    reporterName: 'शबाना शेख',
    mobileNumber: '9234567801',
    newsTitle: 'करमाळा येथील ग्रामीण रुग्णालयात नवीन औषध पुरवठा उपलब्ध',
    description: 'ग्रामीण रुग्णालयात मागील १५ दिवसांपासून सुरू असलेला जीवनरक्षक औषध तुटवडा नवीन साठा आल्याने संपला असून रुग्णांना मोफत वाटप सुरू झाले आहे. रुग्णांनी प्रशासनाचे आभार मानले आहेत.',
    images: ['https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800'],
    status: 'CONVERTED',
    submittedAt: '2026-06-20T09:40:00Z'
  }
];

// Audit Activity logs
export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'l1',
    userId: 'u1',
    userName: 'आनंद देशपांडे (Super Admin)',
    userRole: 'SUPER_ADMIN',
    action: 'LOGIN',
    ipAddress: '157.34.12.98',
    timestamp: '2026-06-21T05:10:22Z',
    details: 'Super admin successfully authenticated.'
  },
  {
    id: 'l2',
    userId: 'u1',
    userName: 'आनंद देशपांडे (Super Admin)',
    userRole: 'SUPER_ADMIN',
    action: 'USER_CREATE',
    ipAddress: '157.34.12.98',
    timestamp: '2026-06-21T05:22:10Z',
    details: 'Created new Admin user: सुधीर कुलकर्णी (sudhir@solapurnews.com)'
  },
  {
    id: 'l3',
    userId: 'r1',
    userName: 'ज्ञानेश्वर महाराज',
    userRole: 'REPORTER',
    action: 'NEWS_CREATE',
    ipAddress: '49.32.189.201',
    timestamp: '2026-06-21T07:45:11Z',
    details: 'Created news draft about Ashadhi Ekadashi preparations.'
  },
  {
    id: 'l4',
    userId: 'u1',
    userName: 'आनंद देशपांडे (Super Admin)',
    userRole: 'SUPER_ADMIN',
    action: 'NEWS_EDIT',
    ipAddress: '157.34.12.98',
    timestamp: '2026-06-21T08:00:00Z',
    details: 'Approved and Published news paper draft: "पंढरपूर आषाढी एकादशी निमित्त विशेष तयारी..."'
  },
  {
    id: 'l5',
    userId: 'u2',
    userName: 'सुधीर कुलकर्णी (Admin)',
    userRole: 'ADMIN',
    action: 'AD_CREATE',
    ipAddress: '183.82.110.15',
    timestamp: '2026-06-21T05:40:00Z',
    details: 'Created new advertisement slot HOME_TOP for "श्री सिद्धेश्वर ट्रॅव्हल्स".'
  }
];

// Portal Settings Seed
export const DEFAULT_SETTINGS: PortalSettings = {
  logoUrl: '',
  brandName: 'सोलापूर Live २४x७',
  tagline: 'सोलापूर जिल्ह्याचे एकमेव विश्वासाह्य महापोर्टल',
  contactEmail: 'contact@solapurlive.com',
  contactPhone: '+91 217 2345678',
  whatsappGroup: 'https://chat.whatsapp.com/mock-whatsapp-group',
  facebookUrl: 'https://facebook.com/solapurlive',
  telegramChannel: 'https://t.me/solapurlivechannel',
  seoTitle: 'Solapur Live 24x7 - Latest Marathi Breaking News from Solapur District',
  seoDescription: 'Read credible Marathi News, Live updates from Solapur city, Pandharpur, Akkalkot, Barshi, Sangola, Mohol, Madha, Karmala, and agriculture, crime, politics news.',
  metaKeywords: ['Solapur Live', 'सोलापूर लाईव्ह', 'Pandharpur live', 'Vitthal Temple', 'Akkalkot Swami Samarth', 'Marathi News PWA']
};
