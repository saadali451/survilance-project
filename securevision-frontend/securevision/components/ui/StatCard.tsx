import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color?: 'red' | 'cyan' | 'yellow' | 'white';
  sub?: string;
}

const colorMap = {
  red: {
    icon: 'text-red-400',
    bg: 'bg-red-600/10',
    border: 'border-red-600/20',
    glow: '0 0 30px rgba(232,32,26,0.15)',
    value: 'text-red-400',
  },
  cyan: {
    icon: 'text-cyan-400',
    bg: 'bg-cyan-400/10',
    border: 'border-cyan-400/20',
    glow: '0 0 30px rgba(0,212,255,0.1)',
    value: 'text-cyan-400',
  },
  yellow: {
    icon: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/20',
    glow: '0 0 30px rgba(255,184,0,0.1)',
    value: 'text-yellow-400',
  },
  white: {
    icon: 'text-gray-300',
    bg: 'bg-white/5',
    border: 'border-white/10',
    glow: 'none',
    value: 'text-white',
  },
};

export default function StatCard({ label, value, icon: Icon, color = 'white', sub }: StatCardProps) {
  const c = colorMap[color];
  return (
    <div
      className={`relative rounded-xl border ${c.border} bg-[#12121A] p-6 overflow-hidden transition-transform hover:scale-[1.02] duration-200`}
      style={{ boxShadow: c.glow }}
    >
      {/* Background decoration */}
      <div className={`absolute top-0 right-0 w-24 h-24 ${c.bg} rounded-bl-[60px] opacity-50`} />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-[0.15em] font-medium mb-2">{label}</p>
          <p className={`text-4xl font-heading font-bold tracking-tight ${c.value}`}>{value}</p>
          {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
        </div>
        <div className={`${c.bg} p-3 rounded-lg`}>
          <Icon className={`${c.icon} w-5 h-5`} />
        </div>
      </div>
    </div>
  );
}
