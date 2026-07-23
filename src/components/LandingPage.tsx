import { useState, useEffect } from 'react';
import { ExternalLink, Zap, Users, TrendingUp, Shield, Hash, Code, Gamepad2, FlaskConical, Newspaper, Film, Dumbbell, UtensilsCrossed, Plane, Camera, Palette, PenTool, Hammer, PawPrint, TreePine, BookOpen, Cpu, Laugh, Feather, MessageCircle } from 'lucide-react';
import { SearchBar } from './SearchBar';
import type { SubredditCategory } from '../types';

interface LandingPageProps {
  onSelectCategory: (category: string) => void;
  onScanSubreddit: (sub: string) => void;
  onSearch: (query: string) => void;
}

export function LandingPage({ onSelectCategory, onScanSubreddit, onSearch }: LandingPageProps) {
  const [categories, setCategories] = useState<Record<string, SubredditCategory>>({});

  useEffect(() => {
    fetch('/data/popular-subreddits.json')
      .then((r) => r.json())
      .then(setCategories)
      .catch(() => {});
  }, []);

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Code, Gamepad2, FlaskConical, TrendingUp, Newspaper, Film, Dumbbell,
    UtensilsCrossed, Plane, Camera, Palette, PenTool, Hammer, PawPrint,
    TreePine, BookOpen, Cpu, Laugh, Feather, MessageCircle, Hash,
  };

  const getIcon = (iconName: string) => {
    return iconMap[iconName] || Hash;
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-text mb-4">
            Scan any Reddit subreddit
          </h1>
          <p className="text-text-dim text-lg max-w-2xl mx-auto mb-8">
            Analyze activity, engagement, contributors, and health metrics
          </p>

          <div className="max-w-xl mx-auto mb-6">
            <SearchBar
              onSearch={(query) => {
                // If it looks like a subreddit name (no spaces, short), scan directly
                if (/^[a-zA-Z0-9_]+$/.test(query) && query.length < 25) {
                  onScanSubreddit(query.replace(/^r\//, ''));
                } else {
                  onSearch(query);
                }
              }}
              placeholder="Enter a subreddit name or search topic..."
            />
          </div>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {[
              { icon: Zap, text: 'Activity analysis' },
              { icon: Users, text: 'Top contributors' },
              { icon: TrendingUp, text: 'Engagement metrics' },
              { icon: Shield, text: 'Health scoring' },
            ].map((feature) => (
              <div key={feature.text} className="flex items-center gap-2 text-text-dim text-sm">
                <feature.icon className="w-4 h-4 text-accent" />
                <span>{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Object.entries(categories).map(([key, cat]) => {
            const Icon = getIcon(cat.icon);
            return (
              <button
                key={key}
                onClick={() => onSelectCategory(key)}
                className="p-4 bg-card border border-border rounded-lg hover:border-accent/50 transition-colors text-left group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <Icon className="w-5 h-5 text-accent" />
                  <span className="font-medium text-text group-hover:text-accent transition-colors">
                    {cat.label}
                  </span>
                </div>
                <span className="text-muted text-xs">{cat.subs.length} subreddits</span>
              </button>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <p className="text-muted text-sm">
            Powered by{' '}
            <a
              href="https://sylvia-api.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline inline-flex items-center gap-1"
            >
              Sylvia API
              <ExternalLink className="w-3 h-3" />
            </a>
            {' '}— get 1,000 free requests
          </p>
        </div>
      </div>
    </div>
  );
}
