import * as React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'orange' | 'green' | 'red' | 'blue' | 'muted';
}

const variantStyles: Record<string, string> = {
  orange: 'bg-brand-500/15 text-brand-400 border border-brand-500/30',
  green:  'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  red:    'bg-red-500/15 text-red-400 border border-red-500/30',
  blue:   'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  muted:  'bg-surface-card text-zinc-400 border border-surface-border',
};

export function Badge({ className, variant = 'orange', children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
