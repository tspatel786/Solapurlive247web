import { NextResponse } from 'next/server';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
};

export function GET() {
  const script = `importScripts('https://www.gstatic.com/firebasejs/10.11.0/firebase-app-compat.js');\nimportScripts('https://www.gstatic.com/firebasejs/10.11.0/firebase-messaging-compat.js');\n\nfirebase.initializeApp(${JSON.stringify(firebaseConfig)});\nconst messaging = firebase.messaging();\n\nmessaging.onBackgroundMessage(function(payload) {\n  const notificationTitle = payload.notification?.title || 'Solapur News';\n  const notificationOptions = {\n    body: payload.notification?.body || 'Latest update available.',\n    icon: '/icons/icon-192x192.png',\n    data: payload.data || {},\n  };\n  self.registration.showNotification(notificationTitle, notificationOptions);\n});\n`;

  return new NextResponse(script, {
    headers: {
      'Content-Type': 'application/javascript',
    },
  });
}
