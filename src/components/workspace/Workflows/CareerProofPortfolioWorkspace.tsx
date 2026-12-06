import React, { useState } from 'react';
import { Feature } from '../../../types/feature';
import { FeatureWorkspaceHeader } from '../FeatureWorkspaceHeader';
import { LocalStoreService, STORAGE_KEYS } from '../../../services/localStore';
import { IntelligenceEngineService } from '../../../services/intelligenceEngine';
import {
  ExternalLink,
  ShieldCheck,
  Plus,
  Trash2,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';

interface CareerProofPortfolioWorkspaceProps {
  feature: Feature;
  onBack: () => void;
}

export interface PortfolioItem {
  id: string;
  title: string;
  role: string;
  period: string;
  summary: string;
  skillsClaimed: string[];
  evidenceType: 'GitHub Repository' | 'Design File' | 'Live Application' | 'Document / Report';
  evidenceUrl: string;
  proofMetrics: string;
}

export const CareerProofPortfolioWorkspace: React.FC<CareerProofPortfolioWorkspaceProps> = ({
  feature,
  onBack,
}) => {
  const [projects, setProjects] = useState<PortfolioItem[]>(() =>
    LocalStoreService.load<PortfolioItem[]>(STORAGE_KEYS.PORTFOLIO_PROJECTS, [])
  );

  const [newTitle, setNewTitle] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newPeriod, setNewPeriod] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newEvidenceType, setNewEvidenceType] = useState<PortfolioItem['evidenceType']>('GitHub Repository');
  const [newEvidenceUrl, setNewEvidenceUrl] = useState('');
  const [newSkills, setNewSkills] = useState('');
  const [newMetrics, setNewMetrics] = useState('');
  const [copied, setCopied] = useState(false);

  const persistProjects = (next: PortfolioItem[]) => {
    setProjects(next);
    LocalStoreService.save(STORAGE_KEYS.PORTFOLIO_PROJECTS, next);
  };

  const handleAddProject = () => {
    if (!newTitle.trim() || !newEvidenceUrl.trim()) return;
    const item: PortfolioItem = {
      id: `proj-${Date.now()}`,
      title: newTitle.trim(),
      role: newRole.trim() || 'Contributor',
      period: newPeriod.trim() || 'Date not specified',
      summary: newSummary.trim() || 'No summary added.',
      skillsClaimed: newSkills.split(',').map((s) => s.trim()).filter(Boolean),
      evidenceType: newEvidenceType,
      evidenceUrl: newEvidenceUrl.trim(),
      proofMetrics: newMetrics.trim() || 'No quantitative metric entered.',
    };
    persistProjects([item, ...projects]);
    setNewTitle('');
    setNewRole('');
    setNewPeriod('');
    setNewSummary('');
    setNewEvidenceUrl('');
    setNewSkills('');
    setNewMetrics('');
  };

  const handleExport = () => {
    const md = IntelligenceEngineService.exportToMarkdown(
      `Evidence-Based Career Portfolio`,
      [
        {
          heading: 'Portfolio Items & Attached Evidence',
          content: projects
            .map(
              (p) =>
                `### ${p.title} (${p.role} • ${p.period})\n- **Evidence (${p.evidenceType})**: ${p.evidenceUrl}\n- **Skills**: ${p.skillsClaimed.join(', ') || 'None tagged'}\n- **Measurable Outcome**: ${p.proofMetrics}\n- **Summary**: ${p.summary}`
            )
            .join('\n\n'),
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
        onExportMarkdown={projects.length > 0 ? handleExport : undefined}
      />

      {/* Add New Project Card */}
      <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">Add Evidence-Backed Project or Work Sample</h3>
          </div>
          {projects.length > 0 && (
            <button
              onClick={handleExport}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Export Portfolio (MD)'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-slate-400 block mb-1">Project / Achievement Title *:</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Project title..."
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Your Role:</label>
            <input
              type="text"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              placeholder="e.g. Frontend Developer"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Time Period:</label>
            <input
              type="text"
              value={newPeriod}
              onChange={(e) => setNewPeriod(e.target.value)}
              placeholder="e.g. Spring 2026"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Evidence Type:</label>
            <select
              value={newEvidenceType}
              onChange={(e) => setNewEvidenceType(e.target.value as PortfolioItem['evidenceType'])}
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            >
              <option>GitHub Repository</option>
              <option>Design File</option>
              <option>Live Application</option>
              <option>Document / Report</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Evidence Link / Artifact Reference *:</label>
            <input
              type="text"
              value={newEvidenceUrl}
              onChange={(e) => setNewEvidenceUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Skills Demonstrated (Comma-separated):</label>
            <input
              type="text"
              value={newSkills}
              onChange={(e) => setNewSkills(e.target.value)}
              placeholder="React, TypeScript, SQL..."
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-slate-400 block mb-1">What You Built / Delivered:</label>
            <input
              type="text"
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="Concise description based only on your actual work..."
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Verified Outcome / Metric:</label>
            <input
              type="text"
              value={newMetrics}
              onChange={(e) => setNewMetrics(e.target.value)}
              placeholder="e.g. Passed 42 unit tests"
              className="w-full p-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Every portfolio item requires an evidence link or artifact reference.</span>
          </span>
          <button
            onClick={handleAddProject}
            disabled={!newTitle.trim() || !newEvidenceUrl.trim()}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save to Portfolio</span>
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="p-10 rounded-3xl glass-panel border border-dashed border-white/10 text-center text-xs text-slate-400">
          Your portfolio is empty. Add your real projects and work samples above (and Job Posting Decoder #16 can automatically match your saved skills!).
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="p-6 rounded-3xl glass-panel border border-white/10 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">{proj.title}</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Evidence Attached
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {proj.role} • {proj.period}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 bg-cyan-950/40 px-3 py-1 rounded-xl border border-cyan-500/30">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{proj.evidenceUrl}</span>
                  </div>
                  <button
                    onClick={() => persistProjects(projects.filter((p) => p.id !== proj.id))}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{proj.summary}</p>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {proj.skillsClaimed.map((s, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2.5 py-0.5 rounded-lg bg-slate-900 border border-white/5 text-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <span className="text-[11px] text-slate-400 font-mono">
                  Outcome: <strong className="text-emerald-300">{proj.proofMetrics}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
