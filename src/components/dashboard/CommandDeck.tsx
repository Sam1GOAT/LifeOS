import React from 'react';
import { Sparkles, ShieldCheck, ArrowRight, BookOpen, Stethoscope, Pill, Receipt, Compass, Layers } from 'lucide-react';

interface CommandDeckProps {
  onLaunchFeatureById: (id: number) => void;
  testedCount: number;
  implementedCount: number;
}

export const CommandDeck: React.FC<CommandDeckProps> = ({
  onLaunchFeatureById,
  testedCount,
  implementedCount,
}) => {
  return (
    <div className="relative overflow-hidden rounded-3xl glass-panel p-6 sm:p-8 border border-white/10 shadow-2xl">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Personal Life & Productivity Workspace</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            One intelligent system for everyday life.
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            <strong className="text-cyan-300 font-semibold">Core Product Principle: </strong>
            Do not simply give the user an answer. Help them understand what it means, where it came from, what is uncertain, and what they can do next.
          </p>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-slate-400">Catalog:</span>
              <span className="font-mono font-bold text-white">24 Tools</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-slate-400">Status:</span>
              <span className="font-mono font-bold text-cyan-300">
                {testedCount} Tested • {implementedCount} Implemented
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-slate-400">6 Uncertainty Tiers</span>
            </div>
          </div>
        </div>

        {/* Priority Quick-Launch Bar */}
        <div className="flex flex-col gap-2.5 p-4 rounded-2xl bg-slate-950/60 border border-white/10 lg:w-80 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" /> Core Priority Tools
            </span>
            <span className="text-[10px] text-cyan-400 font-mono">Quick Launch</span>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => onLaunchFeatureById(1)}
              className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-900/80 hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-xs text-slate-200 transition-all group"
            >
              <div className="flex items-center gap-2">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-medium">1. CarePlan Translator</span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            </button>

            <button
              onClick={() => onLaunchFeatureById(2)}
              className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-900/80 hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-xs text-slate-200 transition-all group"
            >
              <div className="flex items-center gap-2">
                <Pill className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-medium">2. Medicine Label Reader</span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            </button>

            <button
              onClick={() => onLaunchFeatureById(9)}
              className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-900/80 hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-xs text-slate-200 transition-all group"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-medium">9. Study From Your Notes</span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            </button>

            <button
              onClick={() => onLaunchFeatureById(10)}
              className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-900/80 hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-xs text-slate-200 transition-all group"
            >
              <div className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-medium">10. Doubt Map</span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            </button>

            <button
              onClick={() => onLaunchFeatureById(17)}
              className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-900/80 hover:bg-cyan-950/40 border border-white/5 hover:border-cyan-500/40 text-xs text-slate-200 transition-all group"
            >
              <div className="flex items-center gap-2">
                <Receipt className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-medium">17. Bill Breakdown</span>
              </div>
              <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
