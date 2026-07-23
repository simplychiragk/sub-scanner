import type { Post } from '../types';
import { timeAgo, formatNumber } from '../utils';
import { ExternalLink } from 'lucide-react';

interface RecentPostsProps {
  posts: Post[];
}

export function RecentPosts({ posts }: RecentPostsProps) {
  if (posts.length === 0) {
    return <p className="text-muted text-sm">No posts available</p>;
  }

  return (
    <div className="space-y-2">
      {posts.slice(0, 10).map((post) => (
        <div
          key={post.id}
          className="flex items-start gap-3 p-3 bg-bg rounded-lg hover:bg-card transition-colors"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-text font-medium truncate">{post.title}</span>
              <a
                href={`https://reddit.com${post.permalink}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted hover:text-accent transition-colors shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted">
              <span>by u/{post.author}</span>
              <span>{formatNumber(post.score)} pts</span>
              <span>{post.num_comments} comments</span>
              <span>{timeAgo(post.created_utc)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
