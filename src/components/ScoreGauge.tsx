import type { HealthScore } from '../types';

interface ScoreGaugeProps {
  score: HealthScore;
  size?: 'sm' | 'lg';
}

const labelColors: Record<string, string> = {
  Healthy: 'text-green',
  Active: 'text-yellow',
  Quiet: 'text-orange',
  Inactive: 'text-red',
};

const strokeColors: Record<string, string> = {
  Healthy: '#00FF94',
  Active: '#FFD700',
  Quiet: '#FF8C00',
  Inactive: '#FF4444',
};

export function ScoreGauge({ score, size = 'lg' }: ScoreGaugeProps) {
  const radius = size === 'lg' ? 58 : 32;
  const stroke = size === 'lg' ? 8 : 5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score.total / 100) * circumference;
  const fontSize = size === 'lg' ? 'text-4xl' : 'text-xl';
  const labelSize = size === 'lg' ? 'text-sm' : 'text-xs';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: radius * 2 + stroke, height: radius * 2 + stroke }}>
        <svg
          width={radius * 2 + stroke}
          height={radius * 2 + stroke}
          className="transform -rotate-90"
        >
          <circle
            cx={radius + stroke / 2}
            cy={radius + stroke / 2}
            r={radius}
            fill="none"
            stroke="#1e1e24"
            strokeWidth={stroke}
          />
          <circle
            cx={radius + stroke / 2}
            cy={radius + stroke / 2}
            r={radius}
            fill="none"
            stroke={strokeColors[score.label]}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-bold ${fontSize} ${strokeColors[score.label]}`}>{score.total}</span>
        </div>
      </div>
      <span className={`font-medium ${labelSize} ${labelColors[score.label]}`}>
        {score.label}
      </span>

      {size === 'lg' && (
        <div className="mt-2 space-y-1 w-full max-w-[200px]">
          <SubScoreBar label="Activity" value={score.activity} />
          <SubScoreBar label="Engagement" value={score.engagement} />
          <SubScoreBar label="Community" value={score.communitySize} />
          <SubScoreBar label="Recency" value={score.recency} />
          <SubScoreBar label="Quality" value={score.quality} />
          <SubScoreBar label="Moderation" value={score.moderation} />
        </div>
      )}
    </div>
  );
}

function SubScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-muted w-20 text-right">{label}</span>
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className="h-full bg-accent rounded-full"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-text-dim w-6 text-right">{value}</span>
    </div>
  );
}
