import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { ReferralLinkBox } from '@/components/dashboard/ReferralLinkBox';
import { ClicksChart } from '@/components/dashboard/ClicksChart';
import { MousePointerClick, DollarSign, TrendingUp, Users } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import type { Click } from '@/types';

export const metadata: Metadata = {
  title: 'Creator Dashboard',
  description: 'Track your referral clicks, CTR, and estimated earnings on BrokeNews.',
};

// No cache — always fresh for dashboard data
export const dynamic = 'force-dynamic';

const INFLUENCER_SHARE = 0.70;
const ESTIMATED_EARN_PER_CLICK = 0.35; // USD baseline

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect('/auth/login?redirect=/dashboard');

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/auth/login');

  // Fetch clicks for this creator
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: allClicks } = await supabase
    .from('clicks')
    .select('*')
    .eq('referrer_id', user.id)
    .order('created_at', { ascending: false })
    .limit(500);

  const clicks: Click[] = allClicks ?? [];
  const last7 = clicks.filter(c => new Date(c.created_at) > new Date(Date.now() - 7 * 86_400_000));

  const totalClicks = clicks.length;
  const weeklyClicks = last7.length;
  const estimatedEarnings = totalClicks * ESTIMATED_EARN_PER_CLICK * INFLUENCER_SHARE;

  // Simple CTR estimate (clicks / 1000 impressions assumed)
  const ctr = totalClicks > 0 ? ((totalClicks / Math.max(totalClicks * 10, 100)) * 100).toFixed(1) : '0.0';

  // Fetch pending earnings
  const { data: earningsData } = await supabase
    .from('earnings')
    .select('amount, status')
    .eq('referrer_id', user.id);

  const pendingPayout = (earningsData ?? [])
    .filter(e => e.status === 'pending')
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://brokenews.com';

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-zinc-100 tracking-tight">Creator Dashboard</h1>
          <p className="text-zinc-500 mt-1 text-sm">
            Welcome back, <span className="text-brand-400 font-medium">{profile.email}</span>
            {' · '}Ref Code: <code className="font-mono text-zinc-300 bg-surface-card px-1.5 py-0.5 rounded text-xs">{profile.ref_code}</code>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard
            label="Total Clicks"
            value={totalClicks.toLocaleString()}
            sub="All time"
            icon={<MousePointerClick className="h-5 w-5" />}
            trend={weeklyClicks > 0 ? Math.round((weeklyClicks / Math.max(totalClicks - weeklyClicks, 1)) * 100) : undefined}
          />
          <StatsCard
            label="This Week"
            value={weeklyClicks.toLocaleString()}
            sub="Last 7 days"
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <StatsCard
            label="Est. Earnings"
            value={formatPrice(estimatedEarnings)}
            sub="70% rev share"
            icon={<DollarSign className="h-5 w-5" />}
          />
          <StatsCard
            label="Pending Payout"
            value={formatPrice(pendingPayout)}
            sub={`CTR: ${ctr}%`}
            icon={<Users className="h-5 w-5" />}
          />
        </div>

        {/* Referral Link */}
        <div className="mb-6">
          <ReferralLinkBox refCode={profile.ref_code} appUrl={appUrl} />
        </div>

        {/* Chart + Recent Clicks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ClicksChart clicks={clicks} />
          </div>

          {/* Recent Activity */}
          <div className="rounded-2xl bg-surface-card border border-surface-border p-5">
            <h3 className="text-sm font-semibold text-zinc-300 mb-4">Recent Clicks</h3>
            {clicks.length === 0 ? (
              <div className="text-center py-8 text-zinc-600">
                <MousePointerClick className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No clicks yet</p>
                <p className="text-xs mt-1">Share your referral link to start earning</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {clicks.slice(0, 8).map(click => (
                  <li key={click.id} className="flex items-center justify-between py-2 border-b border-surface-border last:border-0">
                    <div>
                      <p className="text-xs font-medium text-zinc-300">
                        Click #{click.id.slice(0, 6)}
                      </p>
                      <p className="text-[10px] text-zinc-600">
                        {new Date(click.created_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-brand-400">
                      +{formatPrice(ESTIMATED_EARN_PER_CLICK * INFLUENCER_SHARE)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Info box */}
        <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
          <p className="text-sm font-semibold text-amber-300">💡 How Earnings Work</p>
          <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
            Estimated earnings are calculated at <strong className="text-zinc-400">$0.35 per click</strong> with a{' '}
            <strong className="text-zinc-400">70/30 split</strong> (you keep 70%).
            Actual payouts may vary based on Amazon commission rates. Payouts are processed monthly via PayPal.
          </p>
        </div>
      </div>
    </div>
  );
}
