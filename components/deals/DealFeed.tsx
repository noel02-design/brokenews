'use client';

import { useState, useTransition, useEffect } from 'react';
import { CategoryFilter } from './CategoryFilter';
import { DealCard } from './DealCard';
import { DealCardSkeleton } from '@/components/ui/skeleton';
import { getDeals } from '@/lib/actions/deals';
import type { Deal, Category } from '@/types';
import { RefreshCw } from 'lucide-react';

interface DealFeedProps {
  initialDeals: Deal[];
}

export function DealFeed({ initialDeals }: DealFeedProps) {
  const [category, setCategory] = useState<Category>('all');
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      const fresh = await getDeals(category);
      setDeals(fresh);
    });
  }, [category]);

  return (
    <section id="deals" className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-zinc-100 tracking-tight">
            Today's Best Deals
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Updated daily · All prices include affiliate tag for your referrals
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-600">
          <RefreshCw className={`h-3.5 w-3.5 ${isPending ? 'animate-spin text-brand-400' : ''}`} />
          {isPending ? 'Refreshing...' : `${deals.length} deals`}
        </div>
      </div>

      {/* Filters */}
      <CategoryFilter active={category} onChange={setCategory} />

      {/* Grid */}
      {isPending ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => <DealCardSkeleton key={i} />)}
        </div>
      ) : deals.length === 0 ? (
        <div className="text-center py-24 text-zinc-600">
          <p className="text-4xl mb-3">🤷</p>
          <p className="font-semibold text-zinc-400">No deals in this category yet</p>
          <p className="text-sm mt-1">Check back soon — we add deals daily!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {deals.map((deal, i) => (
            <div
              key={deal.id}
              className="animate-fade-up"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <DealCard deal={deal} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
