import type { EngagementData } from '../types';

interface EngagementMetricsProps {
  data: EngagementData;
}

export function EngagementMetrics({ data }: EngagementMetricsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Comment Ratio</p>
        <p className="text-xl font-bold text-text">{data.commentRatio.toFixed(1)}</p>
        <p className="text-xs text-muted">comments per post</p>
      </div>
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Upvote Ratio</p>
        <p className="text-xl font-bold text-text">{(data.avgUpvoteRatio * 100).toFixed(1)}%</p>
        <p className="text-xs text-muted">average</p>
      </div>
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Crossposts</p>
        <p className="text-xl font-bold text-text">{data.crossposts}</p>
        <p className="text-xs text-muted">detected</p>
      </div>
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Total Awards</p>
        <p className="text-xl font-bold text-text">{data.totalAwards}</p>
        <p className="text-xs text-muted">across posts</p>
      </div>
    </div>
  );
}
