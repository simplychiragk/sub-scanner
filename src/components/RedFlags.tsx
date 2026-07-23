import { AlertTriangle } from 'lucide-react';
import type { RedFlag } from '../types';

interface RedFlagsProps {
  flags: RedFlag[];
}

export function RedFlags({ flags }: RedFlagsProps) {
  if (flags.length === 0) {
    return (
      <div className="flex items-center gap-2 text-green text-sm">
        <span>No red flags detected</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {flags.map((flag, i) => (
        <div
          key={i}
          className="flex items-start gap-3 p-3 bg-danger/10 border border-danger/20 rounded-lg"
        >
          <AlertTriangle className="w-4 h-4 text-danger mt-0.5 shrink-0" />
          <span className="text-sm text-text">{flag.message}</span>
        </div>
      ))}
    </div>
  );
}
