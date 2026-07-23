import { ArrowLeft } from 'lucide-react';
import type { SubredditScanResult } from '../types';
import { formatNumber } from '../utils';
import { ScoreGauge } from './ScoreGauge';

interface ComparisonViewProps {
  left: SubredditScanResult;
  right: SubredditScanResult;
  onBack: () => void;
}

export function ComparisonView({ left, right, onBack }: ComparisonViewProps) {
  const highlight = (a: number, b: number) => {
    if (a > b) return 'text-green';
    if (a < b) return 'text-danger';
    return '';
  };

  const MetricRow = ({
    label,
    leftVal,
    rightVal,
    format = 'number',
  }: {
    label: string;
    leftVal: number;
    rightVal: number;
    format?: 'number' | 'percent' | 'decimal';
  }) => {
    const fmt = (v: number) => {
      if (format === 'percent') return `${(v * 100).toFixed(1)}%`;
      if (format === 'decimal') return v.toFixed(1);
      return formatNumber(v);
    };
    return (
      <div className="grid grid-cols-3 gap-4 py-2 border-b border-border/50">
        <span className={`text-right font-medium ${highlight(leftVal, rightVal)}`}>
          {fmt(leftVal)}
        </span>
        <span className="text-center text-muted text-sm">{label}</span>
        <span className={`font-medium ${highlight(rightVal, leftVal)}`}>
          {fmt(rightVal)}
        </span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted hover:text-text transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div className="flex justify-center">
            <ScoreGauge score={left.healthScore} size="sm" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-text">Comparison</h1>
            <p className="text-muted text-sm">r/{left.about.display_name} vs r/{right.about.display_name}</p>
          </div>
          <div className="flex justify-center">
            <ScoreGauge score={right.healthScore} size="sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2 text-center">
            <h2 className="text-lg font-bold text-text">r/{left.about.display_name}</h2>
            <p className="text-muted text-sm">{left.about.title}</p>
          </div>
          <div className="space-y-2 text-center">
            <h2 className="text-lg font-bold text-text">r/{right.about.display_name}</h2>
            <p className="text-muted text-sm">{right.about.title}</p>
          </div>
        </div>

        <div className="mt-8 bg-card border border-border rounded-lg p-6">
          <div className="grid grid-cols-3 gap-4 pb-2 border-b border-border mb-2">
            <span className="text-right text-xs text-muted">r/{left.about.display_name}</span>
            <span className="text-center text-xs text-muted">Metric</span>
            <span className="text-xs text-muted">r/{right.about.display_name}</span>
          </div>

          <MetricRow label="Members" leftVal={left.about.subscribers} rightVal={right.about.subscribers} />
          <MetricRow label="Posts/Day" leftVal={left.posts.postsPerDay} rightVal={right.posts.postsPerDay} format="decimal" />
          <MetricRow label="Avg Score" leftVal={left.posts.avgScore} rightVal={right.posts.avgScore} />
          <MetricRow label="Avg Comments" leftVal={left.posts.avgComments} rightVal={right.posts.avgComments} format="decimal" />
          <MetricRow label="Comment Ratio" leftVal={left.engagement.commentRatio} rightVal={right.engagement.commentRatio} format="decimal" />
          <MetricRow label="Upvote Ratio" leftVal={left.engagement.avgUpvoteRatio} rightVal={right.engagement.avgUpvoteRatio} format="percent" />
          <MetricRow label="Text Posts" leftVal={left.posts.textPosts} rightVal={right.posts.textPosts} />
          <MetricRow label="Link Posts" leftVal={left.posts.linkPosts} rightVal={right.posts.linkPosts} />
          <MetricRow label="Image Posts" leftVal={left.posts.imagePosts} rightVal={right.posts.imagePosts} />
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-text mb-2">Rules</h3>
            <p className="text-muted text-sm">{left.about.rules?.length || 0} rules</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-text mb-2">Rules</h3>
            <p className="text-muted text-sm">{right.about.rules?.length || 0} rules</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-text mb-2">Red Flags</h3>
            {left.redFlags.length === 0 ? (
              <p className="text-green text-sm">None detected</p>
            ) : (
              <ul className="space-y-1">
                {left.redFlags.map((f, i) => (
                  <li key={i} className="text-danger text-sm">{f.message}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="text-sm font-medium text-text mb-2">Red Flags</h3>
            {right.redFlags.length === 0 ? (
              <p className="text-green text-sm">None detected</p>
            ) : (
              <ul className="space-y-1">
                {right.redFlags.map((f, i) => (
                  <li key={i} className="text-danger text-sm">{f.message}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
