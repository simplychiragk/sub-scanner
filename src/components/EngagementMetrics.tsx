import type { EngagementData } from '../types';
import { getMetricColor } from '../utils';

interface EngagementMetricsProps {
  data: EngagementData;
}

export function EngagementMetrics({ data }: EngagementMetricsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Avg Comments</p>
        <p className={`text-xl font-bold ${getMetricColor(data.commentRatio, [10, 2])}`}>
          {data.commentRatio.toFixed(1)}
        </p>
        <p className="text-xs text-muted">per post — higher means more discussion</p>
      </div>
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Upvote Ratio</p>
        <p className={`text-xl font-bold ${data.avgUpvoteRatio >= 0.8 ? 'text-green' : data.avgUpvoteRatio >= 0.5 ? 'text-yellow' : 'text-orange'}`}>
          {(data.avgUpvoteRatio * 100).toFixed(1)}%
        </p>
        <p className="text-xs text-muted">avg — above 80% is healthy</p>
      </div>
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Crossposts</p>
        <p className="text-xl font-bold text-text">{data.crossposts}</p>
        <p className="text-xs text-muted">content shared to other subs</p>
      </div>
      <div className="bg-bg rounded-lg p-4">
        <p className="text-muted text-xs mb-1">Total Awards</p>
        <p className="text-xl font-bold text-text">{data.totalAwards}</p>
        <p className="text-xs text-muted">community awards given</p>
      </div>
    </div>
  );
}
