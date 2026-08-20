import React from 'react';
import { clsx } from 'clsx';

interface MatchScoreProps {
  score: number;
  reasons?: string[];
  size?: 'sm' | 'md' | 'lg';
}

export function MatchScore({ score, reasons, size = 'md' }: MatchScoreProps) {
  const radius = size === 'lg' ? 42 : size === 'md' ? 34 : 26;
  const stroke = size === 'lg' ? 5 : 4;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color =
    score >= 80 ? '#2d7d4e' :
    score >= 60 ? '#f59e0b' :
    '#ef4444';

  const svgSize = (radius + stroke + 4) * 2;
  const center = svgSize / 2;

  const textSize = size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-xl' : 'text-base';
  const labelSize = size === 'lg' ? 'text-sm' : 'text-xs';

  return (
    <div className={clsx('flex', size === 'sm' ? 'flex-row items-center gap-3' : 'flex-col items-center gap-3')}>
      {/* Circular gauge */}
      <div className="relative flex-shrink-0">
        <svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#e9ecef"
            strokeWidth={stroke}
          />
          {/* Progress arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${center} ${center})`}
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>
        {/* Score label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={clsx('font-bold leading-none', textSize)} style={{ color }}>
            {score}%
          </span>
          <span className={clsx('text-charcoal-400 leading-none mt-0.5', labelSize)}>match</span>
        </div>
      </div>

      {/* Reasons */}
      {reasons && reasons.length > 0 && size !== 'sm' && (
        <ul className="space-y-1.5 w-full">
          {reasons.map((r, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-charcoal-600">
              <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs">✓</span>
              {r}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
