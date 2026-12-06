import React, { useState, useEffect } from 'react';
import { Settings, Eye, Lock, Trash2, CheckCircle2 } from 'lucide-react';
import { UNCERTAINTY_DEFINITIONS, UncertaintyTier } from '../../types/uncertainty';
import { UncertaintyBadge } from '../ui/UncertaintyBadge';
import { LocalStoreService } from '../../services/localStore';

export const SettingsView: React.FC = () => {
  const [stats, setStats] = useState(() => LocalStoreService.getStorageStats());
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    const sync = () => setStats(LocalStoreService.getStorageStats());
    window.addEventListener('lifeos-storage-updated', sync);
    return () => window.removeEventListener('lifeos-storage-updated', sync);
  }, []);

  const handleClearAllData = () => {
    LocalStoreService.clearAll();
    setStats(LocalStoreService.getStorageStats());
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          <h1 className="text-2xl font-bold text-white">Platform Data & Settings</h1>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Manage your locally stored browser records and review LifeOS provenance and uncertainty definitions.
        </p>
      </div>

      {/* Privacy & Real Local Storage Management */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Lock className="w-4 h-4 text-emerald-400" />
          <h3>Local Browser Storage & Data Controls</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          All documents, notes, logs, and inventories you create are stored strictly inside your browser&apos;s `localStorage`. Nothing is sent to external servers.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-1">
            <span className="text-slate-400 block font-medium">Saved Data Stores:</span>
            <span className="text-white font-mono">{stats.itemCount} active store(s)</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-1">
            <span className="text-slate-400 block font-medium">Storage Footprint:</span>
            <span className="text-cyan-400 font-mono">
              {(stats.totalBytes / 1024).toFixed(2)} KB used locally
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5">
          <button
            onClick={handleClearAllData}
            disabled={stats.itemCount === 0}
            className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/40 disabled:opacity-40 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete All Saved Local Data</span>
          </button>

          {clearedNotice && (
            <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4" /> All saved local data cleared.
            </span>
          )}
        </div>
      </div>

      {/* 6 Uncertainty Tiers Calibration Table */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Eye className="w-4 h-4 text-indigo-400" />
          <h3>The 6 Uncertainty Tiers</h3>
        </div>
        <p className="text-xs text-slate-300">
          LifeOS labels facts, calculations, and interpretations by their origin:
        </p>

        <div className="space-y-2">
          {(Object.keys(UNCERTAINTY_DEFINITIONS) as UncertaintyTier[]).map((tier) => {
            const meta = UNCERTAINTY_DEFINITIONS[tier];
            return (
              <div
                key={tier}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5">
                  <UncertaintyBadge tier={tier} />
                  <span className="text-xs text-slate-300">{meta.description}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 uppercase">
                  Tier: {tier}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Build Footer */}
      <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/5 flex items-center justify-between text-xs text-slate-500">
        <span>LifeOS v1.0 (Local Client Engine)</span>
        <span>React + TypeScript + Vite</span>
      </div>
    </div>
  );
};
