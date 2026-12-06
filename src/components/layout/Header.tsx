import React from 'react';
import { Search, Command, ChevronRight, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onSearchOpen: () => void;
  currentBreadcrumb?: string;
  allFeaturesCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onSearchOpen,
  currentBreadcrumb = 'Overview',
  allFeaturesCount,
}) => {
  return (
    <header className="h-16 px-6 glass-panel border-b border-white/10 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Breadcrumbs & System Identity */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <span className="font-semibold text-slate-200">LifeOS Engine</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
        <span className="text-cyan-400 font-medium capitalize">{currentBreadcrumb}</span>
      </div>

      {/* Middle: Quick Search Trigger */}
      <div className="flex-1 max-w-md mx-6">
        <button
          onClick={onSearchOpen}
          className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-slate-900/70 border border-white/10 hover:border-cyan-500/40 text-slate-400 hover:text-slate-200 transition-all text-xs group"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 transition-colors" />
            <span>Search all {allFeaturesCount} tools & algorithms...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400 border border-white/5">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </button>
      </div>

      {/* Right: Honest Local Mode Indicator */}
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium">Local Client Processing</span>
        </div>
      </div>
    </header>
  );
};
