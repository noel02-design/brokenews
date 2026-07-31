import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface StatsCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  trend?: number; // positive = up, negative = down
  className?: string;
}

export function StatsCard({ label, value, sub, icon, trend, className }: StatsCardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-surface-card border border-surface-border p-5 hover:border-brand-500/30 transition-colors',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="p-2.5 rounded-xl bg-brand-500/10">
          <span className="text-brand-400">{icon}</span>
        </div>
        {typeof trend === 'number' && (
          <span
            className={cn(
              'text-xs font-semibold px-2 py-1 rounded-lg',
              trend >= 0
                ? 'text-emerald-400 bg-emerald-500/10'
                : 'text-red-400 bg-red-500/10'
            )}
          >
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-3xl font-black text-zinc-100 tracking-tight">{value}</p>
        <p className="text-sm font-medium text-zinc-400 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-zinc-600 mt-1">{sub}</p>}
      </div>
    </div>
  );
}
