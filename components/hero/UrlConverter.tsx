'use client';

import { useState, useTransition } from 'react';
import { Search, ExternalLink, Tag, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatPrice, discountPercent } from '@/lib/utils';
import { convertUrl } from '@/lib/actions/deals';
import type { ConvertResult } from '@/types';
import Image from 'next/image';

export function UrlConverter() {
  const [url, setUrl]         = useState('');
  const [result, setResult]   = useState<ConvertResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConvert = () => {
    if (!url.trim()) return;
    startTransition(async () => {
      const res = await convertUrl(url);
      setResult(res);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleConvert();
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6" id="converter">
      {/* URL Input Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
          <input
            id="amazon-url-input"
            type="url"
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste any Amazon product URL..."
            className="w-full h-14 pl-12 pr-4 rounded-2xl bg-surface-card border-2 border-surface-border text-zinc-100 placeholder:text-zinc-500 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
          />
        </div>
        <Button
          id="convert-url-btn"
          size="lg"
          onClick={handleConvert}
          loading={isPending}
          className="rounded-2xl px-7 shrink-0"
        >
          {!isPending && <Tag className="h-5 w-5" />}
          Find Deal
        </Button>
      </div>

      {/* Result */}
      {isPending && (
        <Card className="p-6 flex items-center gap-3 text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-brand-400" />
          <span className="text-sm">Searching for the best deal…</span>
        </Card>
      )}

      {!isPending && result && (
        <div className="animate-fade-up">
          {/* Error */}
          {result.error && (
            <Card className="p-5 flex items-start gap-3 border-red-500/30 bg-red-500/5">
              <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-300">Couldn't find a deal</p>
                <p className="text-xs text-zinc-500 mt-0.5">{result.error}</p>
              </div>
            </Card>
          )}

          {/* Deal Found */}
          {result.found && result.deal && (
            <Card className="overflow-hidden border-brand-500/40 bg-gradient-to-br from-brand-500/5 to-transparent">
              <div className="flex gap-4 p-5">
                <div className="relative w-28 h-28 shrink-0 rounded-xl overflow-hidden bg-white">
                  <Image
                    src={result.deal.image_url}
                    alt={result.deal.title}
                    fill
                    className="object-contain p-2"
                    sizes="112px"
                    unoptimized
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="orange">
                      -{discountPercent(result.deal.original_price, result.deal.discount_price)}% OFF
                    </Badge>
                    <Badge variant="green">
                      <CheckCircle className="h-3 w-3" /> Deal Found
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-100 line-clamp-2 mb-2">
                    {result.deal.title}
                  </h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-black text-brand-400">
                      {formatPrice(result.deal.discount_price)}
                    </span>
                    <span className="text-sm text-zinc-500 line-through">
                      {formatPrice(result.deal.original_price)}
                    </span>
                    <span className="text-xs text-emerald-400 font-medium">
                      Save {formatPrice(result.deal.original_price - result.deal.discount_price)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="px-5 pb-5">
                <a
                  href={result.affiliate_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  id="converter-grab-deal-btn"
                  className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold transition-all duration-200 hover:scale-[1.02] active:scale-95 shadow-lg shadow-brand-500/25"
                  onClick={() => {
                    if (result.deal) {
                      fetch('/api/click', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ dealId: result.deal!.id }),
                      });
                    }
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  Grab This Deal on Amazon
                </a>
              </div>
            </Card>
          )}

          {/* ASIN found but no deal in DB */}
          {!result.error && !result.found && result.asin && (
            <Card className="p-5 border-zinc-700/50">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-brand-500/10">
                  <Tag className="h-4 w-4 text-brand-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-zinc-200">ASIN: {result.asin}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    No active coupon in our database, but we&apos;ve still added your affiliate tag!
                  </p>
                  <a
                    href={result.affiliate_url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    id="converter-affiliate-link"
                    className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors"
                  >
                    Open on Amazon <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
