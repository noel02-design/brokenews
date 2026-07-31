'use client';

import Image from 'next/image';
import { ExternalLink, Clock, TrendingUp, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPrice, discountPercent, timeUntil } from '@/lib/utils';
import { injectAffiliateTag } from '@/lib/affiliate';
import { useEffect, useState } from 'react';
import type { Deal } from '@/types';

interface DealCardProps {
  deal: Deal;
}

export function DealCard({ deal }: DealCardProps) {
  const [timeLeft, setTimeLeft] = useState<string | null>(null);
  const discount = discountPercent(deal.original_price, deal.discount_price);
  const affiliateUrl = injectAffiliateTag(deal.amazon_url);

  useEffect(() => {
    if (!deal.expires_at) return;
    const update = () => setTimeLeft(timeUntil(deal.expires_at!));
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, [deal.expires_at]);

  const handleGrabDeal = async () => {
    try {
      await fetch('/api/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId: deal.id }),
      });
    } catch {
      // Non-blocking — don't block user navigation on analytics errors
    }
    window.open(affiliateUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <article className="group flex flex-col rounded-2xl bg-surface-card border border-surface-border overflow-hidden hover:border-brand-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-brand-500/10 hover:-translate-y-1">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-white overflow-hidden">
        <Image
          src={deal.image_url}
          alt={deal.title}
          fill
          className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized
        />
        {/* Discount badge overlay */}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-brand-500 text-white text-sm font-black shadow-lg shadow-brand-500/30">
            -{discount}%
          </span>
        </div>
        {/* Trending indicator */}
        {deal.category === 'trending' && (
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-surface/80 backdrop-blur-sm text-brand-300 text-xs font-semibold border border-brand-500/20">
              <TrendingUp className="h-3 w-3" /> Hot
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="muted" className="capitalize text-[10px]">
            {deal.category === 'under25' ? 'Under $25' : deal.category}
          </Badge>
          {timeLeft && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-400">
              <Clock className="h-3 w-3" />
              {timeLeft}
            </span>
          )}
        </div>

        <h2 className="text-sm font-semibold text-zinc-100 line-clamp-2 mb-auto leading-snug">
          {deal.title}
        </h2>

        {deal.description && (
          <p className="text-xs text-zinc-500 line-clamp-2 mt-1.5 mb-2">{deal.description}</p>
        )}

        {/* Pricing */}
        <div className="flex items-end justify-between mt-3">
          <div>
            <p className="text-xs text-zinc-500 line-through">{formatPrice(deal.original_price)}</p>
            <p className="text-2xl font-black text-brand-400 leading-none">
              {formatPrice(deal.discount_price)}
            </p>
            <p className="text-xs text-emerald-400 mt-0.5 font-medium">
              Save {formatPrice(deal.original_price - deal.discount_price)}
            </p>
          </div>
          <Button
            id={`grab-deal-${deal.id}`}
            size="sm"
            onClick={handleGrabDeal}
            className="gap-1.5 rounded-xl"
          >
            <Tag className="h-3.5 w-3.5" />
            Grab Deal
          </Button>
        </div>
      </div>
    </article>
  );
}
