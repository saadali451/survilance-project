'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { register } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const update = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      setSuccess(true);
      setTimeout(() => router.push('/login'), 2000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const requirements = [
    { label: 'At least 6 characters', met: form.password.length >= 6 },
    { label: 'Passwords match', met: form.password === form.confirm && form.confirm.length > 0 },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col items-center justify-center px-6 py-16">
      <Link href="/" className="flex items-center gap-2 mb-10">
        <div className="relative w-8 h-8">
          <div className="absolute inset-0 bg-red-600 rounded rotate-45" />
          <Shield className="relative z-10 w-5 h-5 text-white absolute top-1.5 left-1.5" />
        </div>
        <span className="font-heading text-xl font-bold tracking-widest uppercase">
          Secure<span className="text-red-500">Vision</span>
        </span>
      </Link>

      <div className="w-full max-w-sm animate-slide-up">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#1E1E2E] text-xs font-mono text-gray-500 tracking-widest mb-4">
            NEW OPERATOR ACCOUNT
          </div>
          <h1 className="font-heading text-4xl font-bold uppercase tracking-tight">Create Account</h1>
          <p className="text-gray-500 text-sm mt-2">Register to access the surveillance platform</p>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-600/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="font-heading text-2xl font-bold uppercase mb-2">Account Created!</h3>
            <p className="text-gray-500 text-sm">Redirecting to login…</p>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-600/10 border border-red-600/30 text-red-400 text-sm">
                <AlertCircle size={15} className="shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={update('username')}
                  required
                  placeholder="operator_01"
                  className="w-full bg-[#12121A] border border-[#1E1E2E] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/20 transition-all font-mono"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={update('email')}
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
                    value={form.password}
                    onChange={update('password')}
                    required
                    placeholder="••••••••"
                    className="w-full bg-[#12121A] border border-[#1E1E2E] rounded-lg px-4 py-3 pr-10 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/20 transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={form.confirm}
                  onChange={update('confirm')}
                  required
                  placeholder="••••••••"
                  className="w-full bg-[#12121A] border border-[#1E1E2E] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-red-600/60 focus:ring-1 focus:ring-red-600/20 transition-all font-mono"
                />
              </div>

              {/* Requirements */}
              {(form.password || form.confirm) && (
                <div className="space-y-1.5 p-3 rounded-lg bg-[#12121A] border border-[#1E1E2E]">
                  {requirements.map(({ label, met }) => (
                    <div key={label} className={`flex items-center gap-2 text-xs ${met ? 'text-green-400' : 'text-gray-600'}`}>
                      <CheckCircle2 size={12} className={met ? 'text-green-400' : 'text-gray-700'} />
                      {label}
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 hover:shadow-[0_0_30px_rgba(232,32,26,0.35)] flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating Account…
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-6">
              Already have an account?{' '}
              <Link href="/login" className="text-red-400 hover:text-red-300 transition-colors">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
