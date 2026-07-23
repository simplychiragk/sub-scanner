import { ChevronRight } from 'lucide-react';

interface SubredditCardProps {
  name: string;
  onClick: () => void;
}

export function SubredditCard({ name, onClick }: SubredditCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:border-accent/50 transition-colors text-left group"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center">
          <span className="text-accent font-semibold text-sm">r/</span>
        </div>
        <span className="text-text group-hover:text-accent transition-colors">{name}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-muted group-hover:text-accent transition-colors" />
    </button>
  );
}
