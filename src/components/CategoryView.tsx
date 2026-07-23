import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { SubredditCategory } from '../types';
import { SubredditCard } from './SubredditCard';

interface CategoryViewProps {
  category: string;
  onBack: () => void;
  onScanSubreddit: (sub: string) => void;
}

export function CategoryView({ category, onBack, onScanSubreddit }: CategoryViewProps) {
  const [categories, setCategories] = useState<Record<string, SubredditCategory>>({});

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

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text">{cat.label}</h1>
          <p className="text-muted text-sm">{cat.subs.length} subreddits — click one to scan</p>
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
