import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value, max = 100, label, showValue = true, color, size = 'md', className = ''
}) => {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const heights = { sm: 'h-1', md: 'h-2', lg: 'h-3' };
  const defaultColor = pct >= 80 ? 'from-accent-600 to-accent-400' : pct >= 60 ? 'from-primary-600 to-primary-400' : pct >= 40 ? 'from-yellow-600 to-yellow-400' : 'from-red-600 to-red-400';

  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-sm text-surface-400">{label}</span>}
          {showValue && <span className="text-sm font-semibold text-white">{pct}%</span>}
        </div>
      )}
      <div className={`${heights[size]} bg-surface-700 rounded-full overflow-hidden`}>
        <div
          className={`h-full bg-gradient-to-r ${color || defaultColor} rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

interface ScoreCircleProps {
  score: number;
  max?: number;
  size?: number;
  label?: string;
  color?: string;
}

export const ScoreCircle: React.FC<ScoreCircleProps> = ({
  score, max = 100, size = 80, label, color
}) => {
  const pct = Math.min(100, Math.round((score / max) * 100));
  const radius = size * 0.4;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;
  const strokeColor = color || (pct >= 80 ? '#22c55e' : pct >= 60 ? '#3b82f6' : pct >= 40 ? '#eab308' : '#ef4444');

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={size * 0.08}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={strokeColor} strokeWidth={size * 0.08}
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
        <text x="50%" y="50%" textAnchor="middle" dy="0.35em" fill="white" fontSize={size * 0.2} fontWeight="bold">
          {pct}
        </text>
      </svg>
      {label && <span className="text-xs text-surface-400 mt-1">{label}</span>}
    </div>
  );
};
