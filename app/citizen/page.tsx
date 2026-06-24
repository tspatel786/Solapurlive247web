'use client';

import { useEffect, useState } from 'react';
import { Send, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { AuthGate } from '@/components/AuthGate';
import { supabase } from '@/lib/supabaseClient';

interface CitizenReport {
  id: string;
  title_mr: string;
  status: string;
  priority: string;
  created_at: string;
}

export default function CitizenReporterPage() {
  const [reports, setReports] = useState<CitizenReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title_mr: '',
    title_en: '',
    description_mr: '',
    description_en: '',
    reporter_name: '',
    reporter_email: '',
    reporter_phone: '',
    taluka_id: '',
    location_description: '',
    image_urls: [] as string[],
    video_url: '',
  });

  useEffect(() => {
    loadCitizenReports();
  }, []);

  async function loadCitizenReports() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('citizen_reports')
        .select('*')
        .eq('reporter_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (err) {
      console.error('Error loading reports:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitReport() {
    if (!formData.title_mr || !formData.description_mr) {
      alert('कृपया शीर्षक आणि वर्णन भरा');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('citizen_reports').insert([
        {
          title_mr: formData.title_mr,
          title_en: formData.title_en,
          description_mr: formData.description_mr,
          description_en: formData.description_en,
          reporter_id: user.id,
          reporter_name: formData.reporter_name,
          reporter_email: formData.reporter_email,
          reporter_phone: formData.reporter_phone,
          taluka_id: formData.taluka_id,
          location_description: formData.location_description,
          image_urls: formData.image_urls,
          video_url: formData.video_url,
          status: 'PENDING',
          priority: 'NORMAL',
        },
      ]);

      if (error) throw error;

      setFormData({
        title_mr: '',
        title_en: '',
        description_mr: '',
        description_en: '',
        reporter_name: '',
        reporter_email: '',
        reporter_phone: '',
        taluka_id: '',
        location_description: '',
        image_urls: [],
        video_url: '',
      });

      setShowForm(false);
      loadCitizenReports();
      alert('आपली अहवाल यशस्वीरित्या सबमिट केली गेली. आमच्या संपादकांकडून सत्यापनाची प्रतीक्षा करा.');
    } catch (err) {
      console.error('Error submitting report:', err);
      alert('अहवाल सबमिट करण्यात त्रुटी आली');
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />;
      case 'INVESTIGATING':
        return <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      case 'PUBLISHED':
        return <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />;
      case 'REJECTED':
        return <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200';
      case 'INVESTIGATING':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-200';
      case 'PUBLISHED':
        return 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200';
      case 'REJECTED':
        return 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'प्रतीक्षा';
      case 'INVESTIGATING':
        return 'तपास चालू';
      case 'PUBLISHED':
        return 'प्रकाशित';
      case 'REJECTED':
        return 'नाकारली';
      default:
        return status;
    }
  };

  return (
    <AuthGate requiredRole="CITIZEN">
      <main className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Header */}
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-600">
                  Citizen Journalism
                </p>
                <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                  नागरिक पत्रकार
                </h1>
                <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
                  आपल्या समुदायातील महत्वाचा खबर आमच्याकडे सादर करा. आमचे संपादक आपली अहवाल सत्यापन करतील आणि प्रकाशित करतील.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(!showForm)}
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                <Send className="h-5 w-5" />
                नवीन अहवाल
              </button>
            </div>
          </section>

          {/* Form */}
          {showForm && (
            <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-700 dark:bg-slate-900">
              <h2 className="mb-6 text-2xl font-semibold text-slate-950 dark:text-white">
                आपली खबर सादर करा
              </h2>

              <div className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    शीर्षक (मराठी) *
                  </label>
                  <input
                    type="text"
                    value={formData.title_mr}
                    onChange={(e) => setFormData({ ...formData, title_mr: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    placeholder="उदा. पोटखोरीचे गोदाम मिळाले"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    विस्तृत वर्णन (मराठी) *
                  </label>
                  <textarea
                    value={formData.description_mr}
                    onChange={(e) => setFormData({ ...formData, description_mr: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    rows={6}
                    placeholder="जे घडले ते तपशीलवार सांगा..."
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    तालुका *
                  </label>
                  <select
                    value={formData.taluka_id}
                    onChange={(e) => setFormData({ ...formData, taluka_id: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="">-- तालुका निवडा --</option>
                    <option value="solapur">सोलापूर</option>
                    <option value="pandharpur">पंढरपूर</option>
                    <option value="karmala">करमाळा</option>
                    <option value="madha">माढा</option>
                    <option value="akluj">अकलुज</option>
                  </select>
                </div>

                {/* Location Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-900 dark:text-white">
                    ठिकाण विवरण
                  </label>
                  <input
                    type="text"
                    value={formData.location_description}
                    onChange={(e) => setFormData({ ...formData, location_description: e.target.value })}
                    className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                    placeholder="उदा. शहर बाजार, मुख्य रस्ता"
                  />
                </div>

                {/* Contact Info */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white">
                      नाव
                    </label>
                    <input
                      type="text"
                      value={formData.reporter_name}
                      onChange={(e) => setFormData({ ...formData, reporter_name: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                      placeholder="आपले नाव"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white">
                      ईमेल
                    </label>
                    <input
                      type="email"
                      value={formData.reporter_email}
                      onChange={(e) => setFormData({ ...formData, reporter_email: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                      placeholder="ईमेल"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white">
                      फोन
                    </label>
                    <input
                      type="tel"
                      value={formData.reporter_phone}
                      onChange={(e) => setFormData({ ...formData, reporter_phone: e.target.value })}
                      className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                      placeholder="मोबाइल क्रमांक"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleSubmitReport}
                    className="rounded-2xl bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      सबमिट करा
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-2xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    रद्द करा
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Reports List */}
          <section>
            <h2 className="mb-6 text-2xl font-semibold text-slate-950 dark:text-white">
              आपल्या अहवाल
            </h2>

            {loading ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
                <p className="text-lg text-slate-700 dark:text-slate-200">लोड होत आहे...</p>
              </div>
            ) : reports.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-card dark:border-slate-700 dark:bg-slate-900">
                <p className="text-lg text-slate-700 dark:text-slate-200">अद्याप कोणतीही अहवाल नाही</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card transition hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                          {report.title_mr}
                        </h3>
                        <div className="mt-4 flex items-center gap-2">
                          {getStatusIcon(report.status)}
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                              report.status
                            )}`}
                          >
                            {getStatusLabel(report.status)}
                          </span>
                          {report.priority !== 'NORMAL' && (
                            <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                              report.priority === 'HIGH'
                                ? 'bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200'
                            }`}>
                              {report.priority}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                      {new Date(report.created_at).toLocaleDateString('mr-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </AuthGate>
  );
}
