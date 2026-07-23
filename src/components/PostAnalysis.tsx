import type { PostAnalysisData } from '../types';

interface PostAnalysisProps {
  data: PostAnalysisData;
}

export function PostAnalysis({ data }: PostAnalysisProps) {
  const maxTimeCount = Math.max(...data.timeDistribution.map((d) => d.count));
  const maxScoreCount = Math.max(...data.scoreDistribution.map((d) => d.count));
  const maxDomainCount = Math.max(...data.topDomains.map((d) => d.count));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-bg rounded-lg p-4">
          <p className="text-muted text-xs mb-1">Posts/Day</p>
          <p className="text-xl font-bold text-text">{data.postsPerDay.toFixed(1)}</p>
        </div>
        <div className="bg-bg rounded-lg p-4">
          <p className="text-muted text-xs mb-1">Avg Score</p>
          <p className="text-xl font-bold text-text">{data.avgScore.toFixed(0)}</p>
        </div>
        <div className="bg-bg rounded-lg p-4">
          <p className="text-muted text-xs mb-1">Avg Comments</p>
          <p className="text-xl font-bold text-text">{data.avgComments.toFixed(1)}</p>
        </div>
        <div className="bg-bg rounded-lg p-4">
          <p className="text-muted text-xs mb-1">Median Score</p>
          <p className="text-xl font-bold text-text">{data.medianScore.toFixed(0)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-medium text-text mb-3">Post Types</h4>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="h-2 bg-border rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-accent"
                  style={{ width: `${(data.textPosts / data.posts.length) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted">Text: {data.textPosts}</p>
            </div>
            <div className="flex-1">
              <div className="h-2 bg-border rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-yellow"
                  style={{ width: `${(data.linkPosts / data.posts.length) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted">Links: {data.linkPosts}</p>
            </div>
            <div className="flex-1">
              <div className="h-2 bg-border rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-orange"
                  style={{ width: `${(data.imagePosts / data.posts.length) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted">Images: {data.imagePosts}</p>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-text mb-3">Top Domains</h4>
          <div className="space-y-2">
            {data.topDomains.map((d) => (
              <div key={d.domain} className="flex items-center gap-2">
                <div className="h-2 bg-border rounded-full overflow-hidden flex-1">
                  <div
                    className="h-full bg-accent"
                    style={{ width: `${(d.count / maxDomainCount) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-muted w-32 truncate">{d.domain}</span>
                <span className="text-xs text-text-dim w-8 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-text mb-3">Peak Activity Hours</h4>
        <div className="flex items-end gap-1 h-24">
          {data.timeDistribution.map((d) => (
            <div
              key={d.hour}
              className="flex-1 bg-accent/20 rounded-t"
              style={{ height: `${(d.count / maxTimeCount) * 100}%` }}
              title={`${d.hour}:00 - ${d.count} posts`}
            />
          ))}
        </div>
        <div className="flex justify-between text-xs text-muted mt-1">
          <span>0:00</span>
          <span>12:00</span>
          <span>23:00</span>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-text mb-3">Score Distribution</h4>
        <div className="grid grid-cols-5 gap-2">
          {data.scoreDistribution.map((d) => (
            <div key={d.range} className="text-center">
              <div className="h-16 bg-border rounded flex items-end justify-center mb-1">
                <div
                  className="w-full bg-accent rounded-b"
                  style={{ height: `${(d.count / maxScoreCount) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted">{d.range}</p>
              <p className="text-xs text-text-dim">{d.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
