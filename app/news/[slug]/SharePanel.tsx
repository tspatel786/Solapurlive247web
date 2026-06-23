'use client';

import { useEffect, useMemo, useState } from 'react';

interface SharePanelProps {
  slug: string;
  title: string;
  initialShares?: number;
}

const buttonStyles =
  'w-full rounded-2xl border border-slate-200 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800';

export function SharePanel({ slug, title, initialShares = 0 }: SharePanelProps) {
  const [currentOrigin, setCurrentOrigin] = useState<string>('https://solapurnews.vercel.app');
  const [shareCount, setShareCount] = useState<number>(initialShares);
  const [statusMessage, setStatusMessage] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentOrigin(window.location.origin);
    }
  }, []);

  const articleUrl = useMemo(
    () => `${currentOrigin}/news/${slug}`,
    [currentOrigin, slug]
  );

  const shareText = useMemo(
    () => `${title} - सोलापूर न्यूजवर अधिक वाचा\n${articleUrl}`,
    [articleUrl, title]
  );

  const nativeShareSupported =
    typeof navigator !== 'undefined' && Boolean((navigator as any).share);

  const openShareWindow = (href: string) => {
    window.open(href, '_blank', 'noopener,noreferrer');
    setShareCount((value) => value + 1);
    setStatusMessage('शेअर उघडले. धन्यवाद!');
  };

  const handleNativeShare = async () => {
    try {
      if (!nativeShareSupported) return;
      await (navigator as any).share({
        title,
        text: `${title} - सोलापूर न्यूजवर अधिक वाचा`,
        url: articleUrl,
      });
      setShareCount((value) => value + 1);
      setStatusMessage('आपल्या डिव्हाइसवर शेअर संवाद प्रदर्शित केला गेला.');
    } catch (error: any) {
      if (error?.name === 'AbortError') {
        setStatusMessage('शेअर रद्द केले.');
      } else {
        setStatusMessage('शेअरमध्ये अडचण आली. कृपया पुन्हा प्रयत्न करा.');
      }
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setShareCount((value) => value + 1);
      setStatusMessage('लिंक कॉपी झाला. आता पेस्ट करा आणि शेअर करा.');
    } catch (error) {
      setStatusMessage('लिंक कॉपी करण्यात अडचण. कृपया पुन्हा प्रयत्न करा.');
    }
  };

  const shareButtons = [
    {
      label: 'WhatsApp',
      action: () =>
        openShareWindow(
          `https://api.whatsapp.com/send?text=${encodeURIComponent(
            `${title} - ${articleUrl}`
          )}`
        ),
    },
    {
      label: 'Telegram',
      action: () =>
        openShareWindow(
          `https://t.me/share/url?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(
            title
          )}`
        ),
    },
    {
      label: 'Facebook',
      action: () =>
        openShareWindow(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`
        ),
    },
    {
      label: 'Twitter',
      action: () =>
        openShareWindow(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(
            `${title} - ${articleUrl}`
          )}`
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-950 dark:text-white">बातमी शेअर करा</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              आपल्या मित्रांना आणि कुटुंबाला हा लेख थेट WhatsApp, Telegram, Facebook किंवा Twitter वर पाठवा.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {shareCount} शेअर
          </div>
        </div>

        {nativeShareSupported ? (
          <button
            type="button"
            onClick={handleNativeShare}
            className="mt-6 w-full rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            मोबाईलवर नॉटीव्ह शेअर करा
          </button>
        ) : (
          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            मोबाईल किंवा ब्राउझरमध्ये नॅटिव्ह शेअर सपोर्ट नाही. खालील पर्याय वापरा.
          </div>
        )}

        <div className="mt-6 grid gap-3">
          {shareButtons.map((button) => (
            <button
              key={button.label}
              type="button"
              onClick={button.action}
              className={buttonStyles}
            >
              {button.label}
            </button>
          ))}
          <button type="button" onClick={handleCopyLink} className={buttonStyles}>
            Copy Link
          </button>
        </div>

        <div className="mt-5 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <p className="font-medium text-slate-900 dark:text-white">शेअर स्वरूप</p>
          <p className="mt-2 leading-6">
            {title} - सोलापूर न्यूजवर वाचा.
            <br />
            लिंक: {articleUrl}
          </p>
        </div>

        {statusMessage ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
            {statusMessage}
          </div>
        ) : null}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-700 dark:bg-slate-900">
        <h3 className="text-lg font-semibold text-slate-950 dark:text-white">विश्लेषण</h3>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          हा पोर्टल मोबाईल व डेस्कटॉप दोन्हीवर सहज शेअर करता येईल. प्रत्येक क्लिकनंतर स्थानिक रिअल-टाइम शेयर काउंट वाढते आणि वापरकर्ता जलद संपर्क साधू शकतो.
        </p>
      </div>
    </div>
  );
}
