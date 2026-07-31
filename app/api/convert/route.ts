import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { extractASIN } from '@/lib/utils';
import { buildAmazonUrl, injectAffiliateTag } from '@/lib/affiliate';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    if (!url) return NextResponse.json({ error: 'Missing url' }, { status: 400 });

    const asin = extractASIN(url);
    if (!asin) {
      return NextResponse.json(
        { error: 'No valid ASIN found in URL', found: false },
        { status: 422 }
      );
    }

    const supabase = await createClient();
    const { data: deal } = await supabase
      .from('deals')
      .select('*')
      .eq('asin', asin)
      .gt('expires_at', new Date().toISOString())
      .order('discount_price', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!deal) {
      return NextResponse.json({
        found:         false,
        asin,
        affiliate_url: buildAmazonUrl(asin),
      });
    }

    return NextResponse.json({
      found:         true,
      deal,
      asin,
      affiliate_url: injectAffiliateTag(deal.amazon_url),
    });
  } catch (err) {
    console.error('[convert API]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
