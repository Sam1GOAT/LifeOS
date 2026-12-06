import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  User,
  Plus,
  Send,
  Copy,
  Check,
  Trash2,
} from 'lucide-react';

interface CaregiverHandoffWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

interface HandoffLog {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  patientName: string;
  vitals: { bp?: string; pulse?: string; o2?: string; temp?: string };
  completedTasks: string[];
  pendingTasks: string[];
  observations: string;
  priorityAlert?: string;
}

export const CaregiverHandoffWorkspace: React.FC<CaregiverHandoffWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [logs, setLogs] = useState<HandoffLog[]>(() =>
    LocalStoreService.load<HandoffLog[]>(STORAGE_KEYS.CAREGIVER_LOGS, [])
  );

  const [patientName, setPatientName] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [shiftName, setShiftName] = useState('');
  const [bp, setBp] = useState('');
  const [pulse, setPulse] = useState('');
  const [o2, setO2] = useState('');
  const [temp, setTemp] = useState('');
  const [newCompletedText, setNewCompletedText] = useState('');
  const [newPendingText, setNewPendingText] = useState('');
  const [newObservation, setNewObservation] = useState('');
  const [newAlert, setNewAlert] = useState('');
  const [copied, setCopied] = useState(false);

  const persistLogs = (next: HandoffLog[]) => {
    setLogs(next);
    LocalStoreService.save(STORAGE_KEYS.CAREGIVER_LOGS, next);
  };

  const handleAddHandoff = () => {
    if (!authorName.trim() || (!newObservation.trim() && !newCompletedText.trim() && !newPendingText.trim())) {
      return;
    }

    const completedTasks = newCompletedText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const pendingTasks = newPendingText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const newEntry: HandoffLog = {
      id: `log-${Date.now()}`,
      author: authorName.trim(),
      role: shiftName.trim() || 'Caregiver Shift',
      timestamp: new Date().toLocaleString(),
      patientName: patientName.trim() || logs[0]?.patientName || 'Care Recipient',
      vitals: {
        bp: bp.trim() || undefined,
        pulse: pulse.trim() || undefined,
        o2: o2.trim() || undefined,
        temp: temp.trim() || undefined,
      },
      completedTasks,
      pendingTasks,
      observations: newObservation.trim(),
      priorityAlert: newAlert.trim() || undefined,
    };

    persistLogs([newEntry, ...logs]);
    setNewCompletedText('');
    setNewPendingText('');
    setNewObservation('');
    setNewAlert('');
    setBp('');
    setPulse('');
    setO2('');
    setTemp('');
  };

  const handleDeleteLog = (id: string) => {
    persistLogs(logs.filter((l) => l.id !== id));
  };

  const activeLog = logs[0] || null;
  const previousLog = logs[1] || null;

  // Compare new handoff with previous handoff to detect still-unresolved tasks
  const unresolvedFromPrior =
    activeLog && previousLog
      ? previousLog.pendingTasks.filter(
          (prevTask) =>
            !activeLog.completedTasks.some((c) =>
              c.toLowerCase().includes(prevTask.toLowerCase().slice(0, 18))
            )
        )
      : [];

  const handleExport = () => {
    if (!activeLog) return;
    const md = IntelligenceEngineService.exportToMarkdown(
      `Caregiver Handoff Report - ${activeLog.patientName}`,
      [
        {
          heading: 'Latest Shift Status',
          content: `Author: ${activeLog.author} (${activeLog.role})\nLogged: ${activeLog.timestamp}`,
        },
        {
          heading: 'Tasks Completed',
          content: activeLog.completedTasks.length
            ? activeLog.completedTasks.map((t) => `- [x] ${t}`).join('\n')
            : 'None recorded',
        },
        {
          heading: 'Pending Tasks for Next Caregiver',
          content: activeLog.pendingTasks.length
            ? activeLog.pendingTasks.map((t) => `- [ ] ${t}`).join('\n')
            : 'None recorded',
        },
        {
          heading: 'Observations',
          content: activeLog.observations || 'None recorded',
        },
      ]
    );
    IntelligenceEngineService.copyToClipboard(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <FeatureWorkspaceHeader
        feature={feature}
        onBack={onBack}
        onExportMarkdown={activeLog ? handleExport : undefined}
      />

      {/* Active Patient & Latest Vitals Summary (Only shown when real logs exist) */}
      {activeLog && (
        <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{activeLog.patientName}</h2>
              <p className="text-xs text-slate-400">
                Latest update by {activeLog.author} • {activeLog.timestamp}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {activeLog.vitals.bp && (
              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-[10px] text-slate-400 block">BP</span>
                <span className="font-mono font-bold text-white">{activeLog.vitals.bp}</span>
              </div>
            )}
            {activeLog.vitals.pulse && (
              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Pulse</span>
                <span className="font-mono font-bold text-emerald-400">{activeLog.vitals.pulse}</span>
              </div>
            )}
            {activeLog.vitals.o2 && (
              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-[10px] text-slate-400 block">O2 Sat</span>
                <span className="font-mono font-bold text-cyan-400">{activeLog.vitals.o2}</span>
              </div>
            )}
            {activeLog.vitals.temp && (
              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-[10px] text-slate-400 block">Temp</span>
                <span className="font-mono font-bold text-slate-300">{activeLog.vitals.temp}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {activeLog?.priorityAlert && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-300 font-bold uppercase block mb-0.5">
              Priority Shift Alert:
            </strong>
            <span>{activeLog.priorityAlert}</span>
          </div>
        </div>
      )}

      {unresolvedFromPrior.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs space-y-1">
          <strong className="text-rose-300 font-bold uppercase block">
            Unresolved Pending Items Carried Over From Previous Handoff:
          </strong>
          {unresolvedFromPrior.map((item, i) => (
            <div key={i}>• {item}</div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Handoff Entry Form */}
        <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">Record New Shift Handoff</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1">Care Recipient Name:</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder={logs[0]?.patientName || 'Enter patient / recipient name...'}
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-slate-400 block mb-1">Caregiver Name *:</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your name"
                  className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Shift:</label>
                <input
                  type="text"
                  value={shiftName}
                  onChange={(e) => setShiftName(e.target.value)}
                  placeholder="e.g. Morning / Night"
                  className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Recorded Vitals (Optional):</label>
              <div className="grid grid-cols-4 gap-1.5">
                <input
                  type="text"
                  value={bp}
                  onChange={(e) => setBp(e.target.value)}
                  placeholder="BP"
                  className="p-2 rounded-lg bg-slate-950/80 border border-white/10 text-white font-mono"
                />
                <input
                  type="text"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  placeholder="Pulse"
                  className="p-2 rounded-lg bg-slate-950/80 border border-white/10 text-white font-mono"
                />
                <input
                  type="text"
                  value={o2}
                  onChange={(e) => setO2(e.target.value)}
                  placeholder="SpO2"
                  className="p-2 rounded-lg bg-slate-950/80 border border-white/10 text-white font-mono"
                />
                <input
                  type="text"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  placeholder="Temp"
                  className="p-2 rounded-lg bg-slate-950/80 border border-white/10 text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Completed Tasks (One per line):</label>
              <textarea
                rows={2}
                value={newCompletedText}
                onChange={(e) => setNewCompletedText(e.target.value)}
                placeholder="Enter tasks completed during this shift..."
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white resize-none"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Pending Tasks for Next Caregiver (One per line):</label>
              <textarea
                rows={2}
                value={newPendingText}
                onChange={(e) => setNewPendingText(e.target.value)}
                placeholder="Enter tasks still remaining..."
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white resize-none"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Observations:</label>
              <textarea
                rows={2}
                value={newObservation}
                onChange={(e) => setNewObservation(e.target.value)}
                placeholder="Note appetite, mobility, mood, or symptoms..."
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white resize-none"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1">Priority Alert (Optional):</label>
              <input
                type="text"
                value={newAlert}
                onChange={(e) => setNewAlert(e.target.value)}
                placeholder="Critical reminder for incoming caregiver..."
                className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
              />
            </div>

            <button
              onClick={handleAddHandoff}
              disabled={!authorName.trim()}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Record Handoff Entry</span>
            </button>
          </div>
        </div>

        {/* Right 2 Columns: Chronological Handoff Ledger */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Chronological Handoff History ({logs.length} Entry/Entries)</span>
            </h3>
            {activeLog && (
              <button
                onClick={handleExport}
                className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Export Latest Report'}</span>
              </button>
            )}
          </div>

          {logs.length === 0 ? (
            <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
              No handoff entries recorded yet. Submit a shift entry on the left to start your chronological caregiver log.
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white">{log.author}</h4>
                      <span className="text-xs text-slate-400">{log.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded-full border border-cyan-500/20">
                        {log.timestamp}
                      </span>
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {log.completedTasks.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block">
                        Completed on Shift:
                      </span>
                      <div className="space-y-1">
                        {log.completedTasks.map((t, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{t}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {log.pendingTasks.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-white/5">
                      <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider block">
                        Pending for Next Shift:
                      </span>
                      <div className="space-y-1">
                        {log.pendingTasks.map((t, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-amber-200">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                            <span className="font-medium">{t}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {log.observations && (
                    <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/5 text-xs text-slate-300 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Observations:
                      </span>
                      <p className="leading-relaxed">"{log.observations}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
