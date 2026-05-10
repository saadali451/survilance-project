interface AlertBadgeProps {
  type: 'weapon' | string;
}

const typeConfig: Record<string, { label: string; classes: string }> = {
  weapon: {
    label: 'WEAPON',
    classes: 'bg-red-600/20 text-red-400 border border-red-600/40',
  },
};

export default function AlertBadge({ type }: AlertBadgeProps) {
  const config = typeConfig[type] || {
    label: type.toUpperCase(),
    classes: 'bg-gray-500/20 text-gray-400 border border-gray-500/40',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono font-semibold tracking-widest ${config.classes}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${type === 'weapon' ? 'bg-red-500 blink' : 'bg-gray-500'}`} />
      {config.label}
    </span>
  );
}
