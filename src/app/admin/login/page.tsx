'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, Loader2, Eye, EyeOff, AlertTriangle, ArrowLeft } from 'lucide-react';
import { BRAND } from '@/lib/constants/site';
import { getFirstAllowedPath } from '@/lib/permissions-client';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams?.get('reason');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Authentication failed');
        setIsLoading(false);
        return;
      }

      const targetPath = getFirstAllowedPath(data.user);
      router.push(targetPath);
      router.refresh();
    } catch {
      setError('Network error while signing in. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B] px-4 py-12 text-white">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#141416] p-2 shadow-xl">
            <Image
              src="/images/logo.png"
              alt={BRAND.shortName}
              width={48}
              height={48}
              className="object-contain"
            />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber-400">
            {BRAND.fullName}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
            Operations Console
          </h1>
          <p className="mt-1 text-xs text-white/45">
            Authorized staff and administrator sign-in
          </p>
        </div>

        {reason === 'idle_timeout' ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span>You were signed out automatically after 30 minutes of inactivity.</span>
          </div>
        ) : null}

        {reason === 'session_expired' || reason === 'invalid_token' ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span>Your session has expired or was signed in elsewhere. Please sign in again.</span>
          </div>
        ) : null}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#111113] p-6 shadow-2xl sm:p-8"
        >
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-white/50">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gsapparel.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-white/[0.08] bg-[#18181B] py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/25 focus:border-amber-400/50 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-white/50">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-white/[0.08] bg-[#18181B] py-3 pl-10 pr-11 text-sm text-white placeholder:text-white/25 focus:border-amber-400/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/70"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-xs font-bold uppercase tracking-[0.2em] text-black transition-all hover:bg-amber-400 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In to Console'
            )}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/40 transition-colors hover:text-white/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to {BRAND.shortName} Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-xs uppercase tracking-widest text-white/40">
          Loading {BRAND.shortName} Console...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
