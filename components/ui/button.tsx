import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
}

const variantStyles: Record<string, string> = {
  primary:
    'bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40',
  secondary:
    'bg-surface-card hover:bg-surface-muted text-zinc-100 border border-surface-border',
  ghost:
    'hover:bg-surface-card text-zinc-400 hover:text-zinc-100',
  danger:
    'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20',
  outline:
    'border border-brand-500 text-brand-400 hover:bg-brand-500/10',
};

const sizeStyles: Record<string, string> = {
  sm:  'h-8  px-3 text-sm  rounded-lg  gap-1.5',
  md:  'h-10 px-4 text-sm  rounded-xl  gap-2',
  lg:  'h-12 px-6 text-base rounded-xl  gap-2',
  xl:  'h-14 px-8 text-lg  rounded-2xl gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-50 disabled:pointer-events-none active:scale-[0.97]',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        ) : children}
      </button>
    );
  }
);
Button.displayName = 'Button';
