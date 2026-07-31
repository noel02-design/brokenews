export type Category =
  | 'all'
  | 'tech'
  | 'home'
  | 'fashion'
  | 'under25'
  | 'trending';

export interface Deal {
  id: string;
  asin: string;
  title: string;
  description: string | null;
  original_price: number;
  discount_price: number;
  image_url: string;
  amazon_url: string;
  category: Category;
  expires_at: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  role: 'user' | 'influencer' | 'admin';
  ref_code: string;
  created_at: string;
}

export interface Click {
  id: string;
  referrer_id: string | null;
  deal_id: string;
  user_agent: string | null;
  ip_hash: string | null;
  created_at: string;
}

export interface Earning {
  id: string;
  referrer_id: string;
  amount: number;
  status: 'pending' | 'paid';
  created_at: string;
}

export interface DashboardStats {
  total_clicks: number;
  ctr: number;
  estimated_earnings: number;
  recent_clicks: Click[];
}

export interface ConvertResult {
  found: boolean;
  deal?: Deal;
  asin?: string;
  affiliate_url?: string;
  error?: string;
}
