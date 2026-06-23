'use client';

import { useEffect, useState, ReactNode } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

interface AuthGateProps {
  children: ReactNode;
  requiredRole?: 'SUPER_ADMIN' | 'ADMIN' | 'REPORTER' | 'CITIZEN';
}

export function AuthGate({ children, requiredRole }: AuthGateProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [message, setMessage] = useState('प्रमाणित करत आहे...');

  useEffect(() => {
    const restoreSession = async () => {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      if (!session) {
        setMessage('कृपया लॉगिन करा किंवा परवानगी घ्या.');
        setAuthorized(false);
        setIsLoading(false);
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (error || !profile) {
        setMessage('प्रोफाइल मिळवण्यात अडथळा. कृपया पुन्हा प्रयत्न करा.');
        setAuthorized(false);
        setIsLoading(false);
        return;
      }

      const currentRole = profile.role as string;
      const roleRank: Record<string, number> = {
        CITIZEN: 1,
        REPORTER: 2,
        ADMIN: 3,
        SUPER_ADMIN: 4,
      };

      const hasAccess = !requiredRole || (roleRank[currentRole] ?? 0) >= (roleRank[requiredRole] ?? 0);

      if (hasAccess) {
        setAuthorized(true);
      } else {
        setMessage('तुमच्याकडे या विभागात प्रवेशाचा अधिकार नाही.');
      }
      setIsLoading(false);
    };

    restoreSession();
  }, [requiredRole]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-12 text-center dark:bg-slate-950">
        <p className="text-lg font-medium text-slate-700 dark:text-slate-200">{message}</p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-slate-950">
        <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{message}</p>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Staff login is required for this section.</p>
          <Link href="/login" className="mt-8 inline-flex rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
            लॉगिन करा
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
