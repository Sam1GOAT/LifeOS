import React, { useEffect, useState } from 'react';
import { FileText, ArrowUpRight, CheckSquare, ShieldCheck } from 'lucide-react';
import { LifeOSDocument } from '../../types/document';
import { CarePlanTask } from '../../types/workflows';
import { LocalStoreService, STORAGE_KEYS } from '../../services/localStore';

interface RecentActivityWidgetsProps {
  onOpenDocumentVault: () => void;
  onLaunchFeatureById: (id: number) => void;
}

export const RecentActivityWidgets: React.FC<RecentActivityWidgetsProps> = ({
  onOpenDocumentVault,
  onLaunchFeatureById,
}) => {
  const [docs, setDocs] = useState<LifeOSDocument[]>(() =>
    LocalStoreService.load<LifeOSDocument[]>(STORAGE_KEYS.DOCUMENTS, [])
  );
  const [tasks, setTasks] = useState<CarePlanTask[]>(() =>
    LocalStoreService.load<CarePlanTask[]>(STORAGE_KEYS.CAREPLAN_TASKS, [])
  );

  useEffect(() => {
    const sync = () => {
      setDocs(LocalStoreService.load<LifeOSDocument[]>(STORAGE_KEYS.DOCUMENTS, []));
      setTasks(LocalStoreService.load<CarePlanTask[]>(STORAGE_KEYS.CAREPLAN_TASKS, []));
    };
    window.addEventListener('lifeos-storage-updated', sync);
    return () => window.removeEventListener('lifeos-storage-updated', sync);
  }, []);

  const pendingTasks = tasks.filter((t) => !t.completed);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-6">
      {/* 1. Real Saved Document Vault Quick Peek */}
      <div className="rounded-2xl glass-panel p-5 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Your Saved Documents ({docs.length})</span>
          </div>
          <button
            onClick={onOpenDocumentVault}
            className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            <span>Open Vault</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        {docs.length === 0 ? (
          <div
            onClick={onOpenDocumentVault}
            className="p-4 rounded-xl bg-slate-900/50 border border-dashed border-white/10 text-xs text-slate-400 cursor-pointer hover:border-cyan-500/40 transition-colors"
          >
            No documents saved yet. Click to upload a `.txt`, `.md`, or `.csv` file or paste text into your vault.
          </div>
        ) : (
          <div className="space-y-2">
            {docs.slice(0, 3).map((doc) => (
              <div
                key={doc.id}
                onClick={onOpenDocumentVault}
                className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-white/5 cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="space-y-0.5 max-w-[200px]">
                  <span className="text-xs font-medium text-slate-300 truncate block group-hover:text-cyan-300 transition-colors">
                    {doc.name}
                  </span>
                  <span className="text-[10px] text-slate-500 capitalize">
                    {doc.category} • {doc.fileSizeKb} KB
                  </span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                  {doc.segments.length} segs
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Real Saved CarePlan Tasks */}
      <div className="rounded-2xl glass-panel p-5 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <CheckSquare className="w-4 h-4 text-emerald-400" />
            <span>Active CarePlan Tasks ({pendingTasks.length})</span>
          </div>
          <button
            onClick={() => onLaunchFeatureById(1)}
            className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
          >
            CarePlan #1
          </button>
        </div>

        {pendingTasks.length === 0 ? (
          <div
            onClick={() => onLaunchFeatureById(1)}
            className="p-4 rounded-xl bg-slate-900/50 border border-dashed border-white/10 text-xs text-slate-400 cursor-pointer hover:border-emerald-500/40 transition-colors"
          >
            No pending care tasks. Open CarePlan Translator to parse a care document into a checklist.
          </div>
        ) : (
          <div className="space-y-2 text-xs">
            {pendingTasks.slice(0, 2).map((task) => (
              <div
                key={task.id}
                onClick={() => onLaunchFeatureById(1)}
                className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 border border-white/5 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-slate-200 truncate pr-2">{task.taskTitle}</span>
                  <span className="text-[10px] font-mono text-cyan-400 shrink-0">{task.timing}</span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-1">{task.instructions}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Uncertainty & Traceability Guarantee */}
      <div className="rounded-2xl glass-panel p-5 border border-white/10 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          <span>Trust & Provenance Standard</span>
        </div>

        <div className="space-y-2 text-xs text-slate-400 leading-relaxed">
          <p>
            Every extracted fact, mathematical result, and interpretation is explicitly labeled by source and certainty:
          </p>
          <div className="pt-2 flex flex-wrap gap-1.5">
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Source Text
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
              User Provided
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              Calculated
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
              AI Inference
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
              Needs Confirmation
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
