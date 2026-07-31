'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Zap, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';

export default function SignUpPage() {
  const router = useRouter();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [done,     setDone]     = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });

    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }

    setDone(true);
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-16">
        <div className="w-full max-w-md text-center animate-fade-up">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-6 mx-auto">
            <CheckCircle className="h-8 w-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-100 mb-2">Check your inbox</h2>
          <p className="text-zinc-500 text-sm">
            We've sent a confirmation link to <strong className="text-zinc-300">{email}</strong>.
            Click the link to activate your account and access your creator dashboard.
          </p>
          <Link href="/" className="inline-block mt-6 text-brand-400 hover:text-brand-300 text-sm font-medium">
            ← Back to deals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-16">
      <div className="w-full max-w-md animate-fade-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Zap className="h-5 w-5 text-white fill-white" />
            </div>
            <span className="text-2xl font-black text-white">
              Broke<span className="text-brand-400">News</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-zinc-100">Become a Creator</h1>
          <p className="text-zinc-500 text-sm mt-1">
            Sign up free and start earning 70% revenue share
          </p>
        </div>

        {/* Perks */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {['Unique Link', '70% Rev Share', 'Live Analytics'].map(perk => (
            <div key={perk} className="rounded-xl bg-surface-card border border-surface-border p-3 text-center">
              <p className="text-xs font-semibold text-zinc-300">{perk}</p>
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-3xl bg-surface-card border border-surface-border p-8">
          <form onSubmit={handleSignUp} className="space-y-5" id="signup-form">
            <Input
              id="signup-email"
              label="Email Address"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <Input
              id="signup-password"
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              autoComplete="new-password"
              leftIcon={<Lock className="h-4 w-4" />}
            />

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              id="signup-submit-btn"
              type="submit"
              size="lg"
              loading={loading}
              className="w-full rounded-xl"
            >
              <User className="h-5 w-5" />
              Create Free Account
            </Button>
          </form>

          <p className="text-center text-sm text-zinc-500 mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-zinc-700 mt-6">
          By creating an account you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
