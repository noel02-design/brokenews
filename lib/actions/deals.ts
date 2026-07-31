'use server';

import { createClient } from '@/lib/supabase/server';
import { extractASIN } from '@/lib/utils';
import { buildAmazonUrl, injectAffiliateTag } from '@/lib/affiliate';
import type { Deal, Category, ConvertResult } from '@/types';

// ---------------------------------------------------------------
// convertUrl — Hero URL Converter Server Action
// ---------------------------------------------------------------
export async function convertUrl(url: string): Promise<ConvertResult> {
  const asin = extractASIN(url);

  if (!asin) {
    return { found: false, error: 'Could not find a valid ASIN in that URL. Please paste a full Amazon product link.' };
  }

  const supabase = await createClient();

  const { data: deal, error } = await supabase
    .from('deals')
    .select('*')
    .eq('asin', asin)
    .gt('expires_at', new Date().toISOString())
    .order('discount_price', { ascending: true })
    .limit(1)
    .single();

  if (error || !deal) {
    // No deal in DB — return a generic affiliate link
    const affiliate_url = buildAmazonUrl(asin);
    return { found: false, asin, affiliate_url };
  }

  const affiliate_url = injectAffiliateTag(deal.amazon_url);
  return { found: true, deal: deal as Deal, asin, affiliate_url };
}

// ---------------------------------------------------------------
// getDeals — Fetch deal feed (server component use)
// ---------------------------------------------------------------
export async function getDeals(category: Category = 'all'): Promise<Deal[]> {
  const supabase = await createClient();

  let query = supabase
    .from('deals')
    .select('*')
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
    .order('created_at', { ascending: false })
    .limit(24);

  if (category !== 'all') {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data as Deal[];
}

// ---------------------------------------------------------------
// logClick — Click event logger (called from API route)
// ---------------------------------------------------------------
export async function logClickAction(dealId: string, referrerId: string | null, userAgent: string | null, ipHash: string | null) {
  const supabase = await createClient();

  await supabase.from('clicks').insert({
    deal_id:     dealId,
    referrer_id: referrerId,
    user_agent:  userAgent,
    ip_hash:     ipHash,
  });
}
