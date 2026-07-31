const AFFILIATE_TAG = process.env.NEXT_PUBLIC_AFFILIATE_TAG || 'brokenews-20';

/**
 * Injects our affiliate tag into an Amazon URL.
 * Removes any existing 'tag' param and sets ours.
 */
export function injectAffiliateTag(url: string, tag: string = AFFILIATE_TAG): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('tag', tag);
    // Remove tracking params that Amazon reuses for attribution conflicts
    parsed.searchParams.delete('linkCode');
    parsed.searchParams.delete('linkId');
    parsed.searchParams.delete('ref_');
    return parsed.toString();
  } catch {
    // If URL is malformed, return as-is
    return url;
  }
}

/**
 * Builds a clean Amazon product URL from an ASIN with our affiliate tag.
 */
export function buildAmazonUrl(asin: string, tag: string = AFFILIATE_TAG): string {
  return `https://www.amazon.com/dp/${asin}?tag=${tag}`;
}
