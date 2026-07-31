'use client';

import { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ReferralLinkBoxProps {
  refCode: string;
  appUrl?: string;
}

export function ReferralLinkBox({ refCode, appUrl = '' }: ReferralLinkBoxProps) {
  const [copied, setCopied] = useState(false);
  const link = `${appUrl || process.env.NEXT_PUBLIC_APP_URL || 'https://brokenews.com'}/?ref=${refCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const el = document.createElement('textarea');
      el.value = link;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="rounded-2xl bg-surface-card border border-surface-border p-5">
      <h3 className="text-sm font-semibold text-zinc-300 mb-3">Your Referral Link</h3>
      <div className="flex gap-2">
        <div className="flex-1 flex items-center h-11 px-4 rounded-xl bg-surface border border-surface-border overflow-hidden">
          <span className="text-sm text-zinc-400 truncate font-mono">{link}</span>
        </div>
        <Button
          id="copy-referral-btn"
          variant="secondary"
          size="md"
          onClick={handleCopy}
          className="shrink-0"
        >
          {copied ? (
            <><Check className="h-4 w-4 text-emerald-400" /> Copied!</>
          ) : (
            <><Copy className="h-4 w-4" /> Copy</>
          )}
        </Button>
      </div>
      <p className="text-xs text-zinc-600 mt-3">
        Share this link on social media, YouTube, or blogs. Every click through your link will be tracked and attributed to your account.
      </p>
    </div>
  );
}
