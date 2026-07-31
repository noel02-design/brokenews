'use client';

import { cn } from '@/lib/utils';
import type { Category } from '@/types';
import { Cpu, Home, Shirt, DollarSign, TrendingUp, LayoutGrid } from 'lucide-react';

interface CategoryFilterProps {
  active: Category;
  onChange: (cat: Category) => void;
}

const CATEGORIES: { value: Category; label: string; icon: React.ReactNode }[] = [
  { value: 'all',      label: 'All Deals',  icon: <LayoutGrid className="h-4 w-4" /> },
  { value: 'tech',     label: 'Tech',       icon: <Cpu className="h-4 w-4" /> },
  { value: 'home',     label: 'Home',       icon: <Home className="h-4 w-4" /> },
  { value: 'fashion',  label: 'Fashion',    icon: <Shirt className="h-4 w-4" /> },
  { value: 'under25',  label: 'Under $25',  icon: <DollarSign className="h-4 w-4" /> },
  { value: 'trending', label: 'Trending 🔥', icon: <TrendingUp className="h-4 w-4" /> },
];

export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide" role="tablist">
      {CATEGORIES.map(cat => (
        <button
          key={cat.value}
          id={`filter-${cat.value}`}
          role="tab"
          aria-selected={active === cat.value}
          onClick={() => onChange(cat.value)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 shrink-0',
            active === cat.value
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
              : 'bg-surface-card border border-surface-border text-zinc-400 hover:text-zinc-100 hover:border-zinc-600'
          )}
        >
          {cat.icon}
          {cat.label}
        </button>
      ))}
    </div>
  );
}
