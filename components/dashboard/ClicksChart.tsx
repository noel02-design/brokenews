'use client';

import type { Click } from '@/types';

interface ClicksChartProps {
  clicks: Click[];
}

function groupByDay(clicks: Click[]): { label: string; count: number }[] {
  const map: Record<string, number> = {};
  const now = new Date();

  // Build last 7 days labels
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    map[label] = 0;
  }

  clicks.forEach(click => {
    const d = new Date(click.created_at);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    if (label in map) map[label]++;
  });

  return Object.entries(map).map(([label, count]) => ({ label, count }));
}

export function ClicksChart({ clicks }: ClicksChartProps) {
  const data = groupByDay(clicks);
  const max = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="rounded-2xl bg-surface-card border border-surface-border p-5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-semibold text-zinc-300">Clicks — Last 7 Days</h3>
        <span className="text-xs text-zinc-600">{clicks.length} total</span>
      </div>
      <div className="flex items-end justify-between gap-2 h-32">
        {data.map(({ label, count }) => (
          <div key={label} className="flex flex-col items-center gap-1.5 flex-1">
            <span className="text-[10px] text-zinc-500">{count > 0 ? count : ''}</span>
            <div className="w-full rounded-t-md bg-surface-border relative overflow-hidden" style={{ height: '96px' }}>
              <div
                className="absolute bottom-0 left-0 right-0 rounded-t-md bg-gradient-to-t from-brand-600 to-brand-400 transition-all duration-700"
                style={{ height: `${(count / max) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-zinc-600">{label}</span>
          </div>
        ))}
      </div>
      {clicks.length === 0 && (
        <p className="text-center text-sm text-zinc-600 mt-4">
          No clicks yet — share your referral link to get started!
        </p>
      )}
    </div>
  );
}
