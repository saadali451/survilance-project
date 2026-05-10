'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle, Shield, Activity, Clock, RefreshCw, TrendingUp, Settings, Save, Check
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import StatCard from '@/components/ui/StatCard';
import AlertBadge from '@/components/ui/AlertBadge';
import { getDashboardStats, getAllAlerts, getAlertSettings, updateAlertSettings, isAuthenticated, type DashboardStats, type Alert, type AlertSettings } from '@/lib/api';
import { useForm } from 'react-hook-form';

function formatTime(ts: string) {
  const d = new Date(ts);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

function confidenceBar(conf: number) {
  const pct = Math.round(conf * 100);
  const color = pct > 80 ? 'bg-red-500' : pct > 60 ? 'bg-yellow-500' : 'bg-green-500';
  return (
    <div className="flex items-center gap-2 min-w-[80px]">
      <div className="flex-1 h-1.5 bg-[#1E1E2E] rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-gray-400 w-8 text-right">{pct}%</span>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [allAlerts, setAllAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const { register, handleSubmit, reset } = useForm<AlertSettings>();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [s, a, settings] = await Promise.all([getDashboardStats(), getAllAlerts(), getAlertSettings()]);
      setStats(s);
      setAllAlerts(a);
      setLastRefresh(new Date());
      setError('');
      reset(settings); // load settings into form
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const onSettingsSubmit = async (data: AlertSettings) => {
    setSavingSettings(true);
    setSettingsSuccess(false);
    try {
      await updateAlertSettings(data);
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F]">
      <Navbar />

      <main className="pt-16 pb-12">
        {/* Page header */}
        <div className="border-b border-[#1E1E2E] bg-[#0A0A0F]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-gray-600 font-mono uppercase tracking-widest mb-1">
                  <Shield size={11} className="text-red-500" />
                  SecureVision / Dashboard
                </div>
                <h1 className="font-heading text-3xl font-bold uppercase tracking-tight">
                  Security Overview
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-600 font-mono hidden sm:block">
                  {mounted ? `Last updated ${lastRefresh.toLocaleTimeString()}` : 'Loading...'}
                </span>
                <button
                  onClick={fetchData}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 text-sm border border-[#1E1E2E] hover:border-red-600/40 text-gray-400 hover:text-white rounded transition-all"
                >
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {error && (
            <div className="p-4 rounded-lg bg-red-600/10 border border-red-600/30 text-red-400 text-sm flex items-center gap-2">
              <AlertTriangle size={16} />
              {error} — Make sure the backend is running at{' '}
              <code className="font-mono">{process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}</code>
            </div>
          )}

          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
            <StatCard
              label="Total Alerts"
              value={loading ? '—' : stats?.total_alerts ?? 0}
              icon={Activity}
              color="white"
              sub="All time"
            />
            <StatCard
              label="Weapon Alerts"
              value={loading ? '—' : stats?.weapon_alerts ?? 0}
              icon={AlertTriangle}
              color="red"
              sub="Detected"
            />

            <StatCard
              label="Monitored"
              value={loading ? '—' : allAlerts.length}
              icon={Shield}
              color="cyan"
              sub="Events logged"
            />
          </div>

          {/* Settings form */}
          <div className="animate-slide-up animate-slide-up-delay-1.5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-bold uppercase tracking-wide flex items-center gap-2">
                <Settings size={18} className="text-gray-400" />
                Alert Configuration
              </h2>
            </div>

            <div className="rounded-xl border border-[#1E1E2E] bg-[#12121A] p-6 shadow-xl">
              <form onSubmit={handleSubmit(onSettingsSubmit)} className="flex flex-col md:flex-row items-end gap-6 max-w-4xl">
                <div className="w-full flex-1">
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2 border-l border-red-500 pl-2">Recipient Email Address (SMTP Alerts)</label>
                  <input
                    type="email"
                    placeholder="owner@example.com"
                    {...register('target_email')}
                    className="w-full bg-[#0A0A0F] border border-[#2A2A3A] rounded p-2.5 text-sm text-gray-200 focus:outline-none focus:border-red-500/50 transition-colors"
                  />
                </div>

                <div className="w-full flex-1">
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2 border-l border-red-500 pl-2">Recipient Mobile (SMS Alerts)</label>
                  <input
                    type="text"
                    placeholder="+1234567890"
                    {...register('target_phone')}
                    className="w-full bg-[#0A0A0F] border border-[#2A2A3A] rounded p-2.5 text-sm text-gray-200 focus:outline-none focus:border-red-500/50 transition-colors"
                  />
                </div>

                <button
                  disabled={savingSettings}
                  type="submit"
                  className={`flex items-center justify-center gap-2 h-10 px-6 rounded font-semibold text-sm transition-all duration-300 w-full md:w-auto
                      ${settingsSuccess
                      ? 'bg-green-600 hover:bg-green-500 text-white'
                      : 'bg-[#1E1E2E] hover:bg-red-600 text-white border border-[#2A2A3A] hover:border-transparent'}`}
                >
                  {savingSettings ? <RefreshCw className="animate-spin w-4 h-4" /> : settingsSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {savingSettings ? 'Saving...' : settingsSuccess ? 'Saved' : 'Save Config'}
                </button>
              </form>
              <p className="text-xs text-gray-600 mt-4 max-w-2xl leading-relaxed">
                Configure your personal contact endpoints. When the AI Inference engine detects a threat over the confidence threshold, it will immediately utilize Twilio and secure SMTP routes to transmit the payload to these destinations.
              </p>
            </div>
          </div>

          {/* Recent alerts */}
          <div className="animate-slide-up animate-slide-up-delay-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-bold uppercase tracking-wide flex items-center gap-2">
                <Clock size={16} className="text-red-500" />
                Recent Alerts
              </h2>
              <span className="text-xs text-gray-600 font-mono">Last 10 events</span>
            </div>

            <div className="rounded-xl border border-[#1E1E2E] bg-[#12121A] overflow-hidden">
              {loading ? (
                <div className="py-16 text-center text-gray-600">
                  <RefreshCw size={20} className="animate-spin mx-auto mb-3" />
                  <p className="text-sm">Loading alerts…</p>
                </div>
              ) : (stats?.recent_alerts?.length ?? 0) === 0 ? (
                <div className="py-16 text-center text-gray-600">
                  <Shield size={32} className="mx-auto mb-3 opacity-20" />
                  <p className="text-sm">No alerts recorded yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#1E1E2E] bg-[#0A0A0F]">
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">Type</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">Confidence</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">Timestamp</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">Notified</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E1E2E]">
                      {stats?.recent_alerts?.map((alert) => (
                        <tr key={alert.id} className="hover:bg-white/2 transition-colors">
                          <td className="px-6 py-4"><AlertBadge type={alert.type} /></td>
                          <td className="px-6 py-4">{confidenceBar(alert.confidence)}</td>
                          <td className="px-6 py-4 text-xs font-mono text-gray-500">{formatTime(alert.timestamp)}</td>
                          <td className="px-6 py-4">
                            <span className={`text-xs font-mono ${alert.notified ? 'text-green-400' : 'text-gray-600'}`}>
                              {alert.notified ? '✓ Sent' : '— Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* All alerts table */}
          {allAlerts.length > 0 && (
            <div className="animate-slide-up animate-slide-up-delay-3">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-xl font-bold uppercase tracking-wide">All Alerts</h2>
                <span className="text-xs font-mono text-gray-600">{allAlerts.length} total</span>
              </div>

              <div className="rounded-xl border border-[#1E1E2E] bg-[#12121A] overflow-hidden">
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="w-full">
                    <thead className="sticky top-0 z-10">
                      <tr className="border-b border-[#1E1E2E] bg-[#0A0A0F]">
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">ID</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">Type</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">Confidence</th>
                        <th className="px-6 py-3 text-left text-[10px] font-mono text-gray-600 uppercase tracking-widest">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E1E2E]">
                      {allAlerts.map((alert, i) => (
                        <tr key={alert.id} className="hover:bg-white/2 transition-colors">
                          <td className="px-6 py-3 text-[10px] font-mono text-gray-700">#{String(i + 1).padStart(4, '0')}</td>
                          <td className="px-6 py-3"><AlertBadge type={alert.type} /></td>
                          <td className="px-6 py-3">{confidenceBar(alert.confidence)}</td>
                          <td className="px-6 py-3 text-xs font-mono text-gray-500">{formatTime(alert.timestamp)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
