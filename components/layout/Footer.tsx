import Link from 'next/link';
import { Zap, Share2, Heart, Play } from 'lucide-react';


export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-surface-card mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center">
                <Zap className="h-4 w-4 text-white fill-white" />
              </div>
              <span className="text-lg font-black text-white">
                Broke<span className="text-brand-400">News</span>
              </span>
            </div>
            <p className="text-sm text-zinc-500 max-w-xs leading-relaxed">
              The internet's #1 deal aggregator for the US market.
              We find the best Amazon deals so your wallet doesn't have to break the news.
            </p>
            <div className="flex gap-3 mt-5">
            {[Share2, Heart, Play].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="p-2 rounded-lg bg-surface-border hover:bg-surface-muted text-zinc-500 hover:text-zinc-100 transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-200 mb-4">Deals</h3>
            <ul className="space-y-2">
              {['Tech Deals', 'Home & Kitchen', 'Fashion', 'Under $25', 'Trending Now'].map(l => (
                <li key={l}>
                  <Link href="/#deals" className="text-sm text-zinc-500 hover:text-brand-400 transition-colors">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-200 mb-4">Creators</h3>
            <ul className="space-y-2">
              {[
                { label: 'Sign Up', href: '/auth/signup' },
                { label: 'Login',   href: '/auth/login' },
                { label: 'Dashboard', href: '/dashboard' },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-zinc-500 hover:text-brand-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-zinc-600">
            © {new Date().getFullYear()} BrokeNews. All rights reserved.
          </p>
          <p className="text-xs text-zinc-700">
            As an Amazon Associate, we earn from qualifying purchases.
          </p>
        </div>
      </div>
    </footer>
  );
}
