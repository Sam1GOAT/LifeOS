import React from 'react';
import { Feature } from '../../types/feature';
import { StatusPill } from '../ui/StatusPill';
import {
  Stethoscope,
  Pill,
  Users,
  CalendarCheck,
  Building2,
  ShieldAlert,
  Accessibility,
  ClipboardList,
  GraduationCap,
  Compass,
  Award,
  Briefcase,
  UserPlus,
  BookOpen,
  MapPin,
  FileSearch,
  Receipt,
  HandHeart,
  FileCheck,
  Home,
  CreditCard,
  Scale,
  ScrollText,
  Wrench,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface FeatureCardGridProps {
  features: Feature[];
  onSelectFeature: (feature: Feature) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Stethoscope: <Stethoscope className="w-5 h-5 text-emerald-400" />,
  Pill: <Pill className="w-5 h-5 text-emerald-400" />,
  Users: <Users className="w-5 h-5 text-emerald-400" />,
  CalendarCheck: <CalendarCheck className="w-5 h-5 text-emerald-400" />,
  Building2: <Building2 className="w-5 h-5 text-emerald-400" />,
  ShieldAlert: <ShieldAlert className="w-5 h-5 text-emerald-400" />,
  Accessibility: <Accessibility className="w-5 h-5 text-emerald-400" />,
  ClipboardList: <ClipboardList className="w-5 h-5 text-emerald-400" />,
  GraduationCap: <GraduationCap className="w-5 h-5 text-cyan-400" />,
  Compass: <Compass className="w-5 h-5 text-cyan-400" />,
  Award: <Award className="w-5 h-5 text-cyan-400" />,
  Briefcase: <Briefcase className="w-5 h-5 text-indigo-400" />,
  UserPlus: <UserPlus className="w-5 h-5 text-cyan-400" />,
  BookOpen: <BookOpen className="w-5 h-5 text-cyan-400" />,
  MapPin: <MapPin className="w-5 h-5 text-cyan-400" />,
  FileSearch: <FileSearch className="w-5 h-5 text-indigo-400" />,
  Receipt: <Receipt className="w-5 h-5 text-amber-400" />,
  HandHeart: <HandHeart className="w-5 h-5 text-sky-400" />,
  FileCheck: <FileCheck className="w-5 h-5 text-sky-400" />,
  Home: <Home className="w-5 h-5 text-sky-400" />,
  CreditCard: <CreditCard className="w-5 h-5 text-amber-400" />,
  Scale: <Scale className="w-5 h-5 text-amber-400" />,
  ScrollText: <ScrollText className="w-5 h-5 text-sky-400" />,
  Wrench: <Wrench className="w-5 h-5 text-violet-400" />,
};

export const FeatureCardGrid: React.FC<FeatureCardGridProps> = ({
  features,
  onSelectFeature,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {features.map((feature) => {
        const icon = ICON_MAP[feature.icon] || <Sparkles className="w-5 h-5 text-cyan-400" />;

        return (
          <div
            key={feature.id}
            onClick={() => onSelectFeature(feature)}
            className="group relative rounded-2xl glass-panel glass-panel-hover p-5 flex flex-col justify-between cursor-pointer border border-white/10 transition-all select-none"
          >
            {/* Top row */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 group-hover:border-cyan-500/40 group-hover:scale-105 transition-all">
                    {icon}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block">
                      TOOL #{feature.id.toString().padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {feature.categoryName.split(',')[0]}
                    </span>
                  </div>
                </div>
                <StatusPill status={feature.status} size="sm" />
              </div>

              <div>
                <h3 className="text-base font-semibold text-white group-hover:text-cyan-300 transition-colors flex items-center gap-2">
                  {feature.name}
                  {feature.isPriority && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                      Priority
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {feature.tagline}
                </p>
              </div>

              {/* Sample Inputs Pill List */}
              <div className="pt-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                  Expected Inputs:
                </span>
                <div className="flex flex-wrap gap-1">
                  {feature.inputs.slice(0, 2).map((inp, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900/80 text-slate-300 border border-white/5 truncate max-w-[200px]"
                    >
                      {inp}
                    </span>
                  ))}
                  {feature.inputs.length > 2 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-900/40 text-slate-500">
                      +{feature.inputs.length - 2}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom action row */}
            <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-cyan-500" /> Grounded Workflow
              </span>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 group-hover:text-cyan-300 transition-colors"
              >
                <span>Launch Workspace</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
