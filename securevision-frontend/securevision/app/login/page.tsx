'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { login, setToken } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = await login(email, password);
      setToken(token.access_token);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-[#0D0D14] border-r border-[#1E1E2E] items-center justify-center">
        {/* Grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/8 rounded-full blur-[100px]" />

        <div className="relative z-10 max-w-md px-12 text-center">
          {/* Fake camera frame */}
          <div className="relative rounded-2xl border border-[#1E1E2E] bg-[#12121A] overflow-hidden mb-8">
            <div className="aspect-video flex items-center justify-center relative">
              <Shield className="w-20 h-20 text-red-600/30" />
              <div className="absolute inset-0 scan-overlay" />
              {/* Corner brackets */}
              {['top-3 left-3', 'top-3 right-3', 'bottom-3 left-3', 'bottom-3 right-3'].map((pos, i) => (
                <div key={i} className={`absolute ${pos} w-5 h-5`}>
                  <div className={`absolute border-red-500/60 border-[1.5px]
                    ${i === 0 ? 'top-0 left-0 border-r-0 border-b-0 rounded-tl' : ''}
                    ${i === 1 ? 'top-0 right-0 border-l-0 border-b-0 rounded-tr' : ''}
                    ${i === 2 ? 'bottom-0 left-0 border-r-0 border-t-0 rounded-bl' : ''}
                    ${i === 3 ? 'bottom-0 right-0 border-l-0 border-t-0 rounded-br' : ''}
                    w-full h-full`}
                  />
                </div>
              ))}
              <div className="absolute top-3 right-10 flex items-center gap-1.5 text-[10px] font-mono text-green-400">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full blink" />
                LIVE
              </div>
            </div>
          </div>

          <h2 className="font-heading text-3xl font-bold uppercase tracking-wide mb-3">
            Intelligent Surveillance
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            AI-powered real-time threat detection for weapons,
            and suspicious activity across all camera feeds.
          </p>

          {/* Stats row */}
          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {[
              { val: '99.9%', label: 'Uptime' },
              { val: '<1s', label: 'Alert Time' },
              { val: '60%+', label: 'Confidence' },
            ].map(({ val, label }) => (
              <div key={label} className="rounded-lg border border-[#1E1E2E] p-3">
                <p className="text-red-400 font-heading text-xl font-bold">{val}</p>
                <p className="text-gray-600 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 mb-12">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 bg-red-600 rounded rotate-45" />
            <Shield className="relative z-10 w-5 h-5 text-white absolute top-1.5 left-1.5" />
          </div>
          <span className="font-heading text-xl font-bold tracking-widest uppercase">
            Secure<span className="text-red-500">Vision</span>
          </span>
        </Link>

        <div className="w-full max-w-sm animate-slide-up">
          <div className="mb-8">
            <h1 className="font-heading text-4xl font-bold uppercase tracking-tight">Welcome Back</h1>
            <p className="text-gray-500 text-sm mt-2">Sign in to access the surveillance dashboard</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-600/10 border border-red-600/30 text-red-400 text-sm">
              <AlertCircle size={15} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="operator@facility.com"
                className="w-full bg-[#12121A] border border-[#1E1E2E] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/20 transition-all font-mono"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full bg-[#12121A] border border-[#1E1E2E] rounded-lg px-4 py-3 pr-10 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/20 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 transition-colors"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 hover:shadow-[0_0_30px_rgba(232,32,26,0.35)] flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Authenticating…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            No account?{' '}
            <Link href="/register" className="text-red-400 hover:text-red-300 transition-colors">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
