'use client';

import { useEffect, useState } from 'react';
import { Shield, UserX, Check } from 'lucide-react';
import { AuthGate } from '@/components/AuthGate';
import { supabase } from '@/lib/supabaseClient';

interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  role: string;
  status: string;
  created_at: string;
}

export default function ManageUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllUsers();
  }, []);

  async function loadAllUsers() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  }

  async function updateUserRole(userId: string, newRole: string) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;
      loadAllUsers();
      alert('भूमिका अपडेट केली गेली');
    } catch (err) {
      console.error('Error updating role:', err);
      alert('त्रुटी आली');
    }
  }

  async function deactivateUser(userId: string) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'INACTIVE' })
        .eq('id', userId);

      if (error) throw error;
      loadAllUsers();
      alert('वापरकर्ता निष्क्रिय केला गेला');
    } catch (err) {
      console.error('Error deactivating user:', err);
    }
  }

  const getRoleBadge = (role: string) => {
    const colors = {
      SUPER_ADMIN: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      ADMIN: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
      REPORTER: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
      CITIZEN: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    };
    return colors[role as keyof typeof colors] || colors.CITIZEN;
  };

  return (
    <AuthGate requiredRole="SUPER_ADMIN">
      <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              वापरकर्ता व्यवस्थापन
            </h1>
            <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
              सर्व वापरकर्ते, त्यांची भूमिका आणि स्थिती पाहा.
            </p>
          </section>

          {loading ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
              <p className="text-lg text-slate-700 dark:text-slate-200">लोड होत आहे...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
              <p className="text-lg text-slate-700 dark:text-slate-200">कोणतेही वापरकर्ते नाही</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-card dark:border-slate-700 dark:bg-slate-900">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-950 dark:text-white">
                      ईमेल
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-950 dark:text-white">
                      नाव
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-950 dark:text-white">
                      भूमिका
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-950 dark:text-white">
                      स्थिती
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-950 dark:text-white">
                      कृती
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-slate-200 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-6 py-4 text-sm text-slate-900 dark:text-white">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                        {user.full_name || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getRoleBadge(
                            user.role
                          )}`}
                        >
                          {user.role === 'SUPER_ADMIN' && '👑 Super Admin'}
                          {user.role === 'ADMIN' && '🛡️ Admin'}
                          {user.role === 'REPORTER' && '📝 Reporter'}
                          {user.role === 'CITIZEN' && '👤 Citizen'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            user.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
                          }`}
                        >
                          {user.status === 'ACTIVE' ? '✓ सक्रिय' : '— निष्क्रिय'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {user.role !== 'SUPER_ADMIN' && (
                            <>
                              {user.role !== 'ADMIN' && (
                                <button
                                  type="button"
                                  onClick={() => updateUserRole(user.id, 'ADMIN')}
                                  className="rounded px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                  title="Admin बनवा"
                                >
                                  <Shield className="h-4 w-4" />
                                </button>
                              )}
                              {user.status === 'ACTIVE' && (
                                <button
                                  type="button"
                                  onClick={() => deactivateUser(user.id)}
                                  className="rounded px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                  title="निष्क्रिय करा"
                                >
                                  <UserX className="h-4 w-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </AuthGate>
  );
}
