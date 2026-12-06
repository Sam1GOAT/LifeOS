import React from 'react';
import { FeatureCategory, FeatureStatus } from '../../types/feature';
import { CATEGORIES } from '../../data/featuresCatalog';

interface CategoryFilterBarProps {
  selectedCategory: FeatureCategory | 'all';
  selectedStatus: FeatureStatus | 'all';
  onCategoryChange: (cat: FeatureCategory | 'all') => void;
  onStatusChange: (status: FeatureStatus | 'all') => void;
  countsByCategory: Record<string, number>;
}

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  selectedCategory,
  selectedStatus,
  onCategoryChange,
  onStatusChange,
  countsByCategory,
}) => {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-2 border-b border-white/5">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
        <button
          onClick={() => onCategoryChange('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            selectedCategory === 'all'
              ? 'bg-cyan-500 text-black font-semibold shadow-md shadow-cyan-500/20'
              : 'bg-slate-900/60 text-slate-400 hover:text-white border border-white/5 hover:bg-slate-800'
          }`}
        >
          All Domains ({countsByCategory['all'] || 24})
        </button>

        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-white text-slate-950 font-semibold shadow-md'
                  : 'bg-slate-900/60 text-slate-400 hover:text-white border border-white/5 hover:bg-slate-800'
              }`}
            >
              <span>{cat.name.split(',')[0]}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
                {countsByCategory[cat.id] || cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-2 text-xs shrink-0">
        <span className="text-slate-500 text-[11px] uppercase font-bold tracking-wider">Status:</span>
        <select
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value as FeatureStatus | 'all')}
          className="bg-slate-900/80 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          <option value="all">All States</option>
          <option value="Tested">Tested (Phase 2)</option>
          <option value="Implemented">Implemented</option>
          <option value="In progress">In Progress</option>
          <option value="Planned">Planned</option>
        </select>
      </div>
    </div>
  );
};
