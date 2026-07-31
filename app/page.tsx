import type { Metadata } from 'next';
import { Zap, TrendingDown, Tag, Users, ArrowRight, Sparkles } from 'lucide-react';
import { UrlConverter } from '@/components/hero/UrlConverter';
import { DealFeed } from '@/components/deals/DealFeed';
import { getDeals } from '@/lib/actions/deals';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'BrokeNews — Best Amazon Deals & Coupons in the US',
  description:
    'Discover the hottest Amazon deals, coupons, and promo codes updated daily. Paste any Amazon link and instantly find the best coupon or deal price.',
};

// Revalidate every 5 minutes on Vercel
export const revalidate = 300;

const STATS = [
  { value: '12K+', label: 'Active Deals',    icon: <Tag className="h-5 w-5" /> },
  { value: '98%',  label: 'Savings Rate',    icon: <TrendingDown className="h-5 w-5" /> },
  { value: '50K+', label: 'Happy Shoppers',  icon: <Users className="h-5 w-5" /> },
  { value: '$2.4M', label: 'Saved This Month', icon: <Sparkles className="h-5 w-5" /> },
];

export default async function HomePage() {
  const deals = await getDeals('all');

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold mb-6 animate-fade-in">
            <Zap className="h-3.5 w-3.5 fill-brand-400 text-brand-400" />
            Live deals updated every 5 minutes
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-100 leading-[1.05] mb-4 animate-fade-up">
            Stop Paying Full Price.{' '}
            <span className="relative">
              <span className="text-brand-400">Start Saving</span>
              <span className="absolute -bottom-1 left-0 right-0 h-[3px] bg-gradient-to-r from-brand-500 to-brand-300 rounded-full" />
            </span>{' '}
            Today.
          </h1>

          <p className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 animate-fade-up" style={{ animationDelay: '80ms' }}>
            The US market's smartest deal aggregator. Paste any Amazon link below
            to instantly unlock hidden coupons and the lowest price.
          </p>

          {/* URL Converter */}
          <div className="animate-fade-up" style={{ animationDelay: '160ms' }}>
            <UrlConverter />
          </div>

          {/* Social Proof Stats */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-up" style={{ animationDelay: '240ms' }}>
            {STATS.map(stat => (
              <div
                key={stat.label}
                className="rounded-2xl bg-surface-card border border-surface-border p-4 text-center hover:border-brand-500/30 transition-colors"
              >
                <div className="flex justify-center mb-2 text-brand-400">{stat.icon}</div>
                <p className="text-2xl font-black text-zinc-100">{stat.value}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Influencer CTA Banner ───────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600/20 via-brand-500/10 to-transparent border border-brand-500/20 p-6 sm:p-8">
          <div className="absolute right-0 top-0 w-64 h-64 bg-brand-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="p-3 rounded-2xl bg-brand-500/15 border border-brand-500/20">
              <Users className="h-6 w-6 text-brand-400" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-zinc-100">
                Creator? Earn 70% Revenue Share
              </h2>
              <p className="text-sm text-zinc-400 mt-0.5">
                Get your unique referral link, track every click, and earn commission on every deal.
              </p>
            </div>
            <Link
              href="/auth/signup"
              id="hero-creator-cta"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-brand-500/20 shrink-0"
            >
              Join Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Deal Feed ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <DealFeed initialDeals={deals} />
      </section>
    </>
  );
}
