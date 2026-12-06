import React from 'react';
import { FeatureStatus } from '../../types/feature';
import { CheckCircle2, Clock, AlertTriangle, CircleDashed, Sparkles } from 'lucide-react';

interface StatusPillProps {
  status: FeatureStatus;
  size?: 'sm' | 'md';
}

export const StatusPill: React.FC<StatusPillProps> = ({ status, size = 'sm' }) => {
  const styles: Record<
    FeatureStatus,
    { bg: string; text: string; border: string; icon: React.ReactNode }
  > = {
    Planned: {
      bg: 'bg-slate-800/60',
      text: 'text-slate-400',
      border: 'border-slate-700/60',
      icon: <CircleDashed className="w-3 h-3 text-slate-400" />,
    },
    'In progress': {
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      border: 'border-amber-500/30',
      icon: <Clock className="w-3 h-3 text-amber-400" />,
    },
    Implemented: {
      bg: 'bg-cyan-500/10',
      text: 'text-cyan-400',
      border: 'border-cyan-500/30',
      icon: <Sparkles className="w-3 h-3 text-cyan-400" />,
    },
    Tested: {
      bg: 'bg-emerald-500/15',
      text: 'text-emerald-300',
      border: 'border-emerald-500/40',
      icon: <CheckCircle2 className="w-3 h-3 text-emerald-400" />,
    },
    'Needs improvement': {
      bg: 'bg-rose-500/10',
      text: 'text-rose-400',
      border: 'border-rose-500/30',
      icon: <AlertTriangle className="w-3 h-3 text-rose-400" />,
    },
  };

  const current = styles[status] || styles.Planned;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium border ${current.bg} ${current.text} ${current.border} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      }`}
    >
      {current.icon}
      <span>{status}</span>
    </span>
  );
};
