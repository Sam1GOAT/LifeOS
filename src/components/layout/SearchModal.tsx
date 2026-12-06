import React, { useState, useEffect } from 'react';
import { Search, X, ChevronRight } from 'lucide-react';
import { Feature } from '../../types/feature';
import { FEATURES_CATALOG } from '../../data/featuresCatalog';
import { StatusPill } from '../ui/StatusPill';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFeature: (feature: Feature) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectFeature,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredFeatures = FEATURES_CATALOG.filter((f) => {
    const q = query.toLowerCase();
    return (
      f.name.toLowerCase().includes(q) ||
      f.tagline.toLowerCase().includes(q) ||
      f.purpose.toLowerCase().includes(q) ||
      f.categoryName.toLowerCase().includes(q) ||
      f.inputs.some((i) => i.toLowerCase().includes(q))
    );
  });

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredFeatures.length > 0 ? (prev + 1) % filteredFeatures.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredFeatures.length > 0
            ? (prev - 1 + filteredFeatures.length) % filteredFeatures.length
            : 0
        );
      } else if (e.key === 'Enter' && filteredFeatures[activeIndex]) {
        e.preventDefault();
        onSelectFeature(filteredFeatures[activeIndex]);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, filteredFeatures, activeIndex, onSelectFeature]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl rounded-2xl glass-panel border border-cyan-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 bg-slate-900/60">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools by name, problem, or input..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 divide-y divide-white/5">
          {filteredFeatures.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              No LifeOS tools matched "{query}".
            </div>
          ) : (
            filteredFeatures.map((f, idx) => (
              <div
                key={f.id}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onSelectFeature(f);
                  onClose();
                }}
                className={`p-3.5 rounded-xl cursor-pointer transition-all flex items-center justify-between group ${
                  idx === activeIndex ? 'bg-slate-800/90 border border-cyan-500/30' : 'hover:bg-slate-800/60'
                }`}
              >
                <div className="space-y-1 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {f.name}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-white/5">
                      {f.categoryName}
                    </span>
                    <StatusPill status={f.status} size="sm" />
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">{f.tagline}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
            ))
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-5 py-2.5 bg-slate-950/80 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">↑↓</kbd> navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">ENTER</kbd> select
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">ESC</kbd> close
            </span>
          </div>
          <span className="text-cyan-400 font-mono">LifeOS v1.0</span>
        </div>
      </div>
    </div>
  );
};
