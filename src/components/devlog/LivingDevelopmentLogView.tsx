import React, { useState } from 'react';
import { FEATURES_CATALOG } from '../../data/featuresCatalog';
import { DEVELOPMENT_LOG_ENTRIES } from '../../data/developmentLog';
import { StatusPill } from '../ui/StatusPill';
import { ScrollText, Layers, CheckCircle2, Sparkles, Filter, Calendar, Tag } from 'lucide-react';
import { FeatureStatus } from '../../types/feature';

export const LivingDevelopmentLogView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tracker' | 'changelog'>('tracker');
  const [statusFilter, setStatusFilter] = useState<FeatureStatus | 'all'>('all');

  const filteredFeatures = FEATURES_CATALOG.filter((f) => {
    if (statusFilter === 'all') return true;
    return f.status === statusFilter;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">
            Living Development Log & 24-Feature Tracker
          </h1>
        </div>
        <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
          The single source of truth for LifeOS. Tracks the product vision, all 24 planned features, algorithms, uncertainty layers, and development status.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('tracker')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'tracker'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          24-Feature Status Catalogue ({filteredFeatures.length} visible)
        </button>
        <button
          onClick={() => setActiveTab('changelog')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'changelog'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Engineering Changelog ({DEVELOPMENT_LOG_ENTRIES.length} Milestones)
        </button>
      </div>

      {/* TAB 1: 24 Features Tracker Table */}
      {activeTab === 'tracker' && (
        <div className="space-y-4">
          {/* Status Filter */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 text-[11px] font-bold uppercase">Filter Status:</span>
            {['all', 'Tested', 'Implemented', 'In progress', 'Planned'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st as FeatureStatus | 'all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === st
                    ? 'bg-white text-slate-950 font-bold'
                    : 'bg-slate-900/60 text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                    <th className="pb-3 w-12">#</th>
                    <th className="pb-3">Feature Name</th>
                    <th className="pb-3">Category Domain</th>
                    <th className="pb-3">Core Purpose</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredFeatures.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 font-mono text-cyan-400 font-bold">{f.id}</td>
                      <td className="py-3 pr-3 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <span>{f.name}</span>
                          {f.isPriority && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                              Priority 5
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-slate-300 text-[11px]">
                        {f.categoryName.split(',')[0]}
                      </td>
                      <td className="py-3 pr-3 text-slate-400 max-w-md line-clamp-1">
                        {f.purpose}
                      </td>
                      <td className="py-3 text-right">
                        <StatusPill status={f.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Engineering Changelog */}
      {activeTab === 'changelog' && (
        <div className="space-y-4">
          {DEVELOPMENT_LOG_ENTRIES.map((entry) => (
            <div
              key={entry.id}
              className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {entry.version}
                  </span>
                  <h3 className="text-base font-bold text-white">{entry.title}</h3>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {entry.date}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {entry.category}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{entry.summary}</p>

              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  Key Implemented Capabilities:
                </span>
                <ul className="space-y-1">
                  {entry.changes.map((ch, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
