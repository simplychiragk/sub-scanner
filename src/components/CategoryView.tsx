import { useState, useEffect } from 'react';
import { ArrowLeft, Zap } from 'lucide-react';
import type { SubredditCategory } from '../types';
import { SubredditCard } from './SubredditCard';

interface CategoryViewProps {
  category: string;
  onBack: () => void;
  onScanSubreddit: (sub: string) => void;
}

export function CategoryView({ category, onBack, onScanSubreddit }: CategoryViewProps) {
  const [categories, setCategories] = useState<Record<string, SubredditCategory>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/data/popular-subreddits.json')
      .then((r) => r.json())
      .then(setCategories)
      .catch(() => {});
  }, []);

  const cat = categories[category];

  if (!cat) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <p className="text-muted">Category not found</p>
      </div>
    );
  }

  const handleScanAll = async () => {
    setLoading(true);
    const top5 = cat.subs.slice(0, 5);
    for (const sub of top5) {
      await onScanSubreddit(sub);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted hover:text-text transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to categories</span>
        </button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-text">{cat.label}</h1>
            <p className="text-muted text-sm">{cat.subs.length} subreddits</p>
          </div>
          <button
            onClick={handleScanAll}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-bg rounded-lg hover:bg-accent-dim transition-colors disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            {loading ? 'Scanning...' : 'Scan All'}
          </button>
        </div>

        <div className="space-y-2">
          {cat.subs.map((sub) => (
            <SubredditCard
              key={sub}
              name={sub}
              onClick={() => onScanSubreddit(sub)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
