import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { createHash } from 'crypto';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(price);
}

export function discountPercent(original: number, sale: number): number {
  return Math.round(((original - sale) / original) * 100);
}

/**
 * Extracts the ASIN from an Amazon product URL.
 * Handles formats:
 *  - amazon.com/dp/ASIN
 *  - amazon.com/gp/product/ASIN
 *  - amazon.com/exec/obidos/ASIN/ASIN
 *  - amzn.to/short links (not resolvable server-side without redirect)
 */
export function extractASIN(url: string): string | null {
  try {
    const cleaned = url.trim();
    // Match /dp/, /gp/product/, or /exec/obidos/ASIN/
    const patterns = [
      /\/dp\/([A-Z0-9]{10})/i,
      /\/gp\/product\/([A-Z0-9]{10})/i,
      /\/exec\/obidos\/[A-Z]+\/([A-Z0-9]{10})/i,
      /\/product\/([A-Z0-9]{10})/i,
    ];
    for (const pattern of patterns) {
      const match = cleaned.match(pattern);
      if (match) return match[1].toUpperCase();
    }
    // Fallback: check if it's just an ASIN directly
    if (/^[A-Z0-9]{10}$/i.test(cleaned)) return cleaned.toUpperCase();
    return null;
  } catch {
    return null;
  }
}

export function hashIP(ip: string): string {
  return createHash('sha256').update(ip + process.env.HASH_SALT || '').digest('hex').slice(0, 16);
}

export function timeUntil(dateStr: string): string {
  const diff = new Date(dateStr).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const hours = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h left`;
  }
  return `${hours}h ${mins}m left`;
}

export function isExpired(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return new Date(dateStr).getTime() < Date.now();
}
