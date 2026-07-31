import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default:  'BrokeNews — Best Amazon Deals & Coupons in the US',
    template: '%s | BrokeNews',
  },
  description:
    'Discover the hottest Amazon deals, coupons, and promo codes updated daily. Save big on tech, home, fashion & more. The US market\'s #1 affiliate deal aggregator.',
  keywords: ['amazon deals', 'coupons', 'promo codes', 'best deals', 'discounts', 'BrokeNews'],
  authors: [{ name: 'BrokeNews' }],
  creator: 'BrokeNews',
  openGraph: {
    type:        'website',
    locale:      'en_US',
    url:         'https://brokenews.com',
    siteName:    'BrokeNews',
    title:       'BrokeNews — Best Amazon Deals & Coupons',
    description: 'The US market\'s #1 Amazon deal aggregator. Save big every day.',
  },
  twitter: {
    card:        'summary_large_image',
    title:       'BrokeNews — Best Amazon Deals',
    description: 'Daily Amazon deals curated for the US market.',
  },
  robots: {
    index:  true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor:  '#f97316',
  width:       'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
