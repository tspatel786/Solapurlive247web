# Production Deployment & Architecture Guide: Solapur News (सोलापूर न्यूज)

This guide provides step-by-step instructions for deploying the production-grade Solapur News portal with your requested enterprise stacks: **Next.js 15 (App Router)**, **Supabase Auth & Database**, **Cloudflare R2**, **Firebase Cloud Messaging (FCM)**, and **Vercel**.

---

## 1. Supabase (Database & Authentication) Setup

### Step A: Initialize Database Schema
1. Log into your [Supabase Dashboard](https://supabase.com).
2. Create a new project (e.g., `Solapur-News`).
3. Navigate to **SQL Editor** in the left sidebar.
4. Click **New Query**, paste the contents of `/DATABASE_SCHEMA.sql` (generated in the root of this project), and click **Run**.
5. Verify that all tables (`profiles`, `news`, `advertisements`, `citizen_reports`, `epapers`, `audit_logs`, etc.) are successfully created.

### Step B: Configure Authentication & Roles Triggers
We want Postgres to automatically insert a profile row into `public.profiles` whenever a user signs up via Supabase Auth:

```sql
-- Trigger to insert new auth signup into profile profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role, is_active)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.meta_data->>'name', 'नवीन वाचक'),
    'VISITOR', -- defaults to visitor; can be updated to SUPER_ADMIN/ADMIN/REPORTER manually by Super Admin
    true
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Step C: Retrieve Environment Keys
Retrieve your **Project URL** and **Anon API Key** from **Project Settings > API** in Supabase and add them to your environment configuration `.env.production`.

---

## 2. Cloudflare R2 Storage Integration

Cloudflare R2 is an S3-compatible object store with zero egress fees. It stores News photos, layout banners, paper editions, and reporter resumes.

### Step A: Bucket Creation
1. Go to your [Cloudflare Dashboard](https://dash.cloudflare.com) and click **R2**.
2. Click **Create Bucket** and name it `solapur-news-media`.
3. In the bucket settings, click **Allow Public Access (Custom Domain)** or enable the managed `pub-....r2.dev` public URL to allow public visitor image downloads.

### Step B: Generate S3 Credentials
1. Under **R2 > Manage R2 API Tokens**, click **Create API Token**.
2. Choose **Edit (Read/Write)** access.
3. Obtain:
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_ENDPOINT_URL` (looks like `https://<account-id>.r2.cloudflarestorage.com`)
   - `R2_PUBLIC_DOMAIN` (e.g., `https://media.solapurnews.com` or custom CNAME)

### Step C: Next.js API Route for uploading (`/app/api/upload/route.ts`)
Implement S3 Client upload using AWS SDK v3 in your Next.js project:

```typescript
import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT_URL!,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export async function POST(req: Request) {
  try {
    const { filename, contentType } = await req.json();
    const key = `uploads/${Date.now()}-${filename}`;
    
    // Generate a secure presigned upload URL for 60 seconds
    const command = new PutObjectCommand({
      Bucket: 'solapur-news-media',
      Key: key,
      ContentType: contentType,
    });
    
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 });
    const publicUrl = `${process.env.R2_PUBLIC_DOMAIN}/${key}`;
    
    return NextResponse.json({ uploadUrl, publicUrl });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
```

---

## 3. Firebase Cloud Messaging (FCM) Integration

To alert PWA installations instantly of breaking news, configure FCM:

### Step A: Setup Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com).
2. Create a project named `Solapur News`.
3. Click the gear icon > **Project Settings > Cloud Messaging**.
4. Generate a **Web Push certificates key pair (VAPID key)**. Keep this string safe.

### Step B: Native Service Worker Setup
Create `/public/firebase-messaging-sw.js` in your directory to receive background push notices:

```javascript
importScripts('https://www.gstatic.com/firebasejs/9.18.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.18.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "solapur-news.firebaseapp.com",
  projectId: "solapur-news",
  storageBucket: "solapur-news.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icons/icon-192.png',
    data: { url: payload.data?.url || '/' }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
```

### Step C: Request Notifications Permission (Client Hook)
```typescript
import { useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken } from 'firebase/messaging';

export function usePushNotification() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const requestNotificationPermission = async () => {
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            const firebaseApp = initializeApp({ /* config */ });
            const messaging = getMessaging(firebaseApp);
            const token = await getToken(messaging, { vapidKey: 'YOUR_VAPID_KEY' });
            console.log('FCM Token:', token);
            // Save token to profile table in database to allow category/taluka targets
          }
        } catch (error) {
          console.error('An error occurred while fetching token:', error);
        }
      };
      
      requestNotificationPermission();
    }
  }, []);
}
```

---

## 4. Next.js 15 App router Deployment (Vercel)

Now that database, CDN storage, and notifications are ready, deploy to Vercel:

### Step A: Environment Configuration `.env`
Ensure these environment variables are fully configured:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-proj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Cloudflare R2 Keys (Secret, server-side only)
R2_ACCESS_KEY_ID=xxx
R2_SECRET_ACCESS_KEY=yyy
R2_ENDPOINT_URL=https://<account-id>.r2.cloudflarestorage.com
R2_PUBLIC_DOMAIN=https://media.solapurnews.com

# Gemini API Key (Secret, server-side only)
GEMINI_API_KEY=your-gemini-api-key

# Firebase Cloud Messaging config (Public & Secret)
NEXT_PUBLIC_FIREBASE_VAPID_KEY=vapid_key_string
FIREBASE_SENDER_AUTH_KEY=firebase_server_sender_key
```

### Step B: Build and Test Run
To deploy, run the standard Vercel deploy tool or push to GitHub and pair the Vercel app.

```bash
# Push directly onto GitHub and connect project to Vercel
npm run build
```

Your Solapur News PWA is now fully optimized, scalable, secure, and production ready!
