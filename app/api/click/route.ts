import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hashIP } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { dealId } = await request.json();
    if (!dealId) return NextResponse.json({ error: 'Missing dealId' }, { status: 400 });

    const supabase = await createClient();

    // Get referrer from secure cookie
    const referrerCode = request.cookies.get('bn_ref')?.value ?? null;

    let referrerId: string | null = null;
    if (referrerCode) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('ref_code', referrerCode)
        .single();
      referrerId = profile?.id ?? null;
    }

    // Hash the IP for privacy
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ??
      request.headers.get('x-real-ip') ?? 'unknown';
    const ipHash = hashIP(ip);

    const userAgent = request.headers.get('user-agent') ?? null;

    await supabase.from('clicks').insert({
      deal_id:     dealId,
      referrer_id: referrerId,
      user_agent:  userAgent,
      ip_hash:     ipHash,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[click API]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
