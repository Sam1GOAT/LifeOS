import React from 'react';
import {
  LayoutDashboard,
  HeartPulse,
  GraduationCap,
  Briefcase,
  Wallet,
  Landmark,
  Share2,
  FolderLock,
  ScrollText,
  Settings,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { FeatureCategory } from '../../types/feature';

export type NavView =
  | 'overview'
  | 'category'
  | 'documents'
  | 'devlog'
  | 'settings'
  | 'feature-workspace';

interface SidebarProps {
  currentView: NavView;
  selectedCategory: FeatureCategory | null;
  onSelectOverview: () => void;
  onSelectCategory: (cat: FeatureCategory) => void;
  onSelectDocuments: () => void;
  onSelectDevLog: () => void;
  onSelectSettings: () => void;
  isCollapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  selectedCategory,
  onSelectOverview,
  onSelectCategory,
  onSelectDocuments,
  onSelectDevLog,
  onSelectSettings,
}) => {
  const categoryItems: { id: FeatureCategory; label: string; icon: React.ReactNode; count: number; color: string }[] = [
    { id: 'health', label: 'Health & Care', icon: <HeartPulse className="w-4 h-4" />, count: 8, color: 'text-emerald-400' },
    { id: 'education', label: 'Education', icon: <GraduationCap className="w-4 h-4" />, count: 4, color: 'text-cyan-400' },
    { id: 'careers', label: 'Careers', icon: <Briefcase className="w-4 h-4" />, count: 4, color: 'text-indigo-400' },
    { id: 'money', label: 'Money & Bills', icon: <Wallet className="w-4 h-4" />, count: 3, color: 'text-amber-400' },
    { id: 'public-services', label: 'Public Services', icon: <Landmark className="w-4 h-4" />, count: 3, color: 'text-sky-400' },
    { id: 'community', label: 'Community', icon: <Share2 className="w-4 h-4" />, count: 2, color: 'text-violet-400' },
  ];

  return (
    <aside className="w-64 shrink-0 h-screen sticky top-0 flex flex-col justify-between glass-panel border-r border-white/10 p-4 select-none z-30">
      <div>
        {/* Brand */}
        <div
          onClick={onSelectOverview}
          className="flex items-center gap-3 px-3 py-3 rounded-2xl cursor-pointer hover:bg-white/5 transition-all mb-4 group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg text-white tracking-tight">LifeOS</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono font-medium">
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">One system for everyday life</p>
          </div>
        </div>

        {/* Primary Nav */}
        <div className="space-y-1">
          <button
            onClick={onSelectOverview}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
              currentView === 'overview'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview Deck</span>
            </div>
            <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
              24 Tools
            </span>
          </button>
        </div>

        {/* Categories Section */}
        <div className="mt-6">
          <div className="px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">
            Domains & Categories
          </div>
          <div className="space-y-0.5">
            {categoryItems.map((cat) => {
              const isActive = currentView === 'category' && selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-slate-800/80 text-white border border-white/10 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={cat.color}>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{cat.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Intelligence & Data Vault */}
        <div className="mt-6">
          <div className="px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">
            Workspace Storage
          </div>
          <div className="space-y-0.5">
            <button
              onClick={onSelectDocuments}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                currentView === 'documents'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FolderLock className="w-4 h-4 text-sky-400" />
                <span>Document Vault</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-300">
                Files
              </span>
            </button>

            <button
              onClick={onSelectDevLog}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                currentView === 'devlog'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ScrollText className="w-4 h-4 text-emerald-400" />
                <span>Living Dev Log</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300">
                Status
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer System Status */}
      <div className="pt-4 border-t border-white/5 space-y-2">
        <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5 text-[11px]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Offline-First
            </span>
            <span className="text-emerald-400 font-medium">Browser Local</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            Data stays in your browser storage. Nothing is uploaded externally.
          </p>
        </div>

        <button
          onClick={onSelectSettings}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
            currentView === 'settings'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Data & Settings</span>
        </button>
      </div>
    </aside>
  );
};
