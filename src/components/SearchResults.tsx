import { ArrowLeft } from 'lucide-react';
import type { SearchResult } from '../types';
import { SubredditCard } from './SubredditCard';

interface SearchResultsProps {
  query: string;
  results: SearchResult[];
  loading: boolean;
  error?: string;
  onBack: () => void;
  onScan: (sub: string) => void;
}

export function SearchResults({ query, results, loading, error, onBack, onScan }: SearchResultsProps) {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted hover:text-text transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text mb-1">
            Search: "{query}"
          </h1>
          <p className="text-muted text-sm">
            {loading ? 'Searching...' : `${results.length} subreddits found`}
          </p>
        </div>

        {error && (
          <div className="p-4 bg-danger/10 border border-danger/20 rounded-lg mb-6">
            <p className="text-danger text-sm">{error}</p>
          </div>
        )}

        {loading && results.length === 0 && (
          <div className="flex items-center justify-center py-16">
            <div className="flex items-center gap-3 text-muted">
              <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              <span>Searching subreddits...</span>
            </div>
          </div>
        )}

        {!loading && results.length === 0 && !error && (
          <div className="text-center py-16">
            <p className="text-muted mb-2">No subreddits found for "{query}"</p>
            <p className="text-muted text-sm">Try a different search term or enter a subreddit name directly</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-2">
            {results.map((result) => (
              <SubredditCard
                key={result.name}
                name={result.name}
                onClick={() => onScan(result.name)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
