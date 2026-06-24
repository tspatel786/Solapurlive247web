import './globals.css';
import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Solapur News | सोलापूर न्यूज',
  description: 'सोलापूर जिल्ह्यातील त्वरित आणि विश्वसनीय मराठी डिजिटल न्यूज पोर्टल',
  metadataBase: new URL('https://solapurnews.vercel.app'),
  openGraph: {
    title: 'Solapur News | सोलापूर न्यूज',
    description: 'Solapur district digital news portal with Marathi coverage, PWA support, and admin workflows.',
    url: 'https://solapurnews.vercel.app',
    siteName: 'Solapur News',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Solapur News | सोलापूर न्यूज',
    description: 'Solapur district digital news portal with Marathi coverage, PWA support, and admin workflows.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mr" suppressHydrationWarning>
      <body>
        <Providers>
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
