import React from 'react';
import { UncertaintyTier, UNCERTAINTY_DEFINITIONS } from '../../types/uncertainty';

interface UncertaintyBadgeProps {
  tier: UncertaintyTier;
  showDescription?: boolean;
  className?: string;
  onClick?: () => void;
}

export const UncertaintyBadge: React.FC<UncertaintyBadgeProps> = ({
  tier,
  showDescription = false,
  className = '',
  onClick,
}) => {
  const meta = UNCERTAINTY_DEFINITIONS[tier] || UNCERTAINTY_DEFINITIONS.source_text;

  return (
    <span
      onClick={onClick}
      title={meta.description}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder} ${
        onClick ? 'cursor-pointer hover:brightness-125' : ''
      } ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor} animate-pulse-subtle`} />
      <span>{meta.label}</span>
      {showDescription && (
        <span className="text-[10px] text-slate-400 font-normal ml-1">({meta.description})</span>
      )}
    </span>
  );
};
