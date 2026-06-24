'use client';

import { useEffect, useState } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { messaging } from '@/lib/firebaseClient';

const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
const FCM_WORKER_PATH = '/sw-fcm.js';

export default function FcmSubscriber() {
  const [status, setStatus] = useState<'idle' | 'unsupported' | 'prompt' | 'blocked' | 'subscribing' | 'subscribed' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      setStatus('unsupported');
      setMessage('तुमच्या ब्राउझरमध्ये पुश नोटिफिकेशन समर्थीत नाही.');
      return;
    }

    if (Notification.permission === 'granted') {
      setStatus('subscribed');
      setMessage('नोटिफिकेशन्स सक्षम आहेत.');
      subscribeToFcm().catch(() => {});
      return;
    }

    if (Notification.permission === 'denied') {
      setStatus('blocked');
      setMessage('नोटिफिकेशन्स ब्लॉक आहेत. ब्राउझर सेटिंग तपासा.');
      return;
    }

    setStatus('prompt');
    setMessage('पुश नोटिफिकेशन्स चालू करण्यासाठी क्लिक करा.');
  }, []);

  useEffect(() => {
    if (status !== 'subscribed') return;

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('FCM foreground message received:', payload);
      const notificationTitle = payload.notification?.title || 'Solapur News';
      const notificationBody = payload.notification?.body || 'नवीन अपडेट उपलब्ध आहे.';
      setMessage(`${notificationTitle}: ${notificationBody}`);
    });

    return () => unsubscribe();
  }, [status]);

  async function subscribeToFcm() {
    if (!vapidKey) {
      setStatus('error');
      setMessage('Firebase VAPID key is आवश्यक आहे. सेट करा NEXT_PUBLIC_FIREBASE_VAPID_KEY.');
      return;
    }

    try {
      setStatus('subscribing');
      const registration = await navigator.serviceWorker.register(FCM_WORKER_PATH);
      const fcmToken = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: registration,
      });

      if (!fcmToken) {
        throw new Error('FCM टोकन मिळाला नाही');
      }

      const response = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: fcmToken, topics: ['all'] }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || 'FCM सबस्क्रिप्शन त्रुटी');
      }

      setStatus('subscribed');
      setMessage('तुम्ही FCM नोटिफिकेशन्ससाठी यशस्वीरित्या सबस्क्राइब झाले आहात.');
    } catch (err) {
      console.error('FCM subscription failed:', err);
      setStatus('error');
      setMessage('FCM सबस्क्रिप्शन अयशस्वी. कंसोल तपासा.');
    }
  }

  async function handleEnableClick() {
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus('blocked');
        setMessage('नोटिफिकेशन्स परवानगी देण्यात आली नाही.');
        return;
      }
    }

    await subscribeToFcm();
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleEnableClick}
        disabled={status === 'subscribing' || status === 'subscribed' || status === 'unsupported'}
        className="rounded-full border border-brand-600 bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {status === 'subscribed'
          ? 'Subscribed'
          : status === 'subscribing'
          ? 'Subscribing...'
          : status === 'unsupported'
          ? 'Unsupported'
          : 'Notify Me'}
      </button>
      <span className="hidden sm:inline-block text-xs text-slate-500 dark:text-slate-400">{message}</span>
    </div>
  );
}
