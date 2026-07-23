import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight, Users, Calendar, FileText, Shield } from 'lucide-react';
import type { SubredditScanResult } from '../types';
import { formatDate, formatNumber } from '../utils';
import { ScoreGauge } from './ScoreGauge';
import { PostAnalysis } from './PostAnalysis';
import { ContributorTable } from './ContributorTable';
import { EngagementMetrics } from './EngagementMetrics';
import { RecentPosts } from './RecentPosts';
import { RelatedSubs } from './RelatedSubs';
import { RedFlags } from './RedFlags';

interface ScanResultsProps {
  result: SubredditScanResult;
  onBack: () => void;
  onScanSubreddit: (sub: string) => void;
  onCompare: (sub: string) => void;
}

export function ScanResults({ result, onBack, onScanSubreddit, onCompare }: ScanResultsProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    overview: true,
    posts: true,
    engagement: true,
    contributors: true,
    recent: true,
    redflags: true,
    related: false,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const { about, posts, engagement, contributors, redFlags, healthScore, relatedSubs } = result;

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

        <div className="flex flex-col md:flex-row items-start gap-6 mb-8">
          <ScoreGauge score={healthScore} />
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-text">r/{about.display_name}</h1>
              {about.over18 && (
                <span className="px-2 py-0.5 bg-danger/20 text-danger text-xs rounded">NSFW</span>
              )}
            </div>
            <p className="text-text-dim text-sm mb-2">{about.title}</p>
            <p className="text-muted text-xs mb-4 line-clamp-2">{about.public_description}</p>
            <div className="flex flex-wrap gap-4 text-xs text-muted">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {formatNumber(about.subscribers)} members
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Created {formatDate(about.created_utc)}
              </span>
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                {about.rules?.length || 0} rules
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Section
            title="Overview"
            isOpen={openSections.overview}
            onToggle={() => toggleSection('overview')}
          >
            {about.rules && about.rules.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-text mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-accent" />
                  Rules
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-text-dim">
                  {about.rules.map((rule, i) => (
                    <li key={i}>{rule.short_name}</li>
                  ))}
                </ol>
              </div>
            )}
          </Section>

          <Section
            title="Post Analysis"
            isOpen={openSections.posts}
            onToggle={() => toggleSection('posts')}
          >
            <PostAnalysis data={posts} />
          </Section>

          <Section
            title="Engagement"
            isOpen={openSections.engagement}
            onToggle={() => toggleSection('engagement')}
          >
            <EngagementMetrics data={engagement} />
          </Section>

          <Section
            title="Top Contributors"
            isOpen={openSections.contributors}
            onToggle={() => toggleSection('contributors')}
          >
            <ContributorTable contributors={contributors} />
          </Section>

          <Section
            title="Recent Posts"
            isOpen={openSections.recent}
            onToggle={() => toggleSection('recent')}
          >
            <RecentPosts posts={posts.posts.slice(0, 10)} />
          </Section>

          <Section
            title="Red Flags"
            isOpen={openSections.redflags}
            onToggle={() => toggleSection('redflags')}
          >
            <RedFlags flags={redFlags} />
          </Section>

          <Section
            title="Related Subreddits"
            isOpen={openSections.related}
            onToggle={() => toggleSection('related')}
          >
            <RelatedSubs subs={relatedSubs} onScan={onScanSubreddit} />
          </Section>
        </div>

        <div className="mt-8">
          <button
            onClick={() => onCompare(about.display_name)}
            className="w-full py-3 bg-card border border-border rounded-lg text-text hover:border-accent/50 transition-colors"
          >
            Compare with another subreddit
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-bg/50 transition-colors"
      >
        <span className="font-medium text-text">{title}</span>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-muted" />
        ) : (
          <ChevronRight className="w-4 h-4 text-muted" />
        )}
      </button>
      {isOpen && <div className="p-4 pt-0">{children}</div>}
    </div>
  );
}
