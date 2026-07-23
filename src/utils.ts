import type { Post, Contributor, RedFlag } from './types';

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function formatDate(utc: number): string {
  const date = new Date(utc * 1000);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function timeAgo(utc: number): string {
  const seconds = Math.floor(Date.now() / 1000 - utc);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
  return `${Math.floor(seconds / 2592000)}mo ago`;
}

export function calculatePostsPerDay(posts: Post[]): number {
  if (posts.length === 0) return 0;
  const oldest = Math.min(...posts.map((p) => p.created_utc));
  const newest = Math.max(...posts.map((p) => p.created_utc));
  const timeSpanDays = Math.max((newest - oldest) / 86400, 1);
  return posts.length / timeSpanDays;
}

export function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function calculateAverage(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function getTimeDistribution(posts: Post[]): { hour: number; count: number }[] {
  const dist = new Array(24).fill(0);
  posts.forEach((p) => {
    const hour = new Date(p.created_utc * 1000).getHours();
    dist[hour]++;
  });
  return dist.map((count, hour) => ({ hour, count }));
}

export function getScoreDistribution(posts: Post[]): { range: string; count: number }[] {
  const ranges = [
    { range: '0-10', count: 0 },
    { range: '10-50', count: 0 },
    { range: '50-100', count: 0 },
    { range: '100-500', count: 0 },
    { range: '500+', count: 0 },
  ];

  posts.forEach((p) => {
    if (p.score <= 10) ranges[0].count++;
    else if (p.score <= 50) ranges[1].count++;
    else if (p.score <= 100) ranges[2].count++;
    else if (p.score <= 500) ranges[3].count++;
    else ranges[4].count++;
  });

  return ranges;
}

export function getTopDomains(posts: Post[]): { domain: string; count: number }[] {
  const domainCounts: Record<string, number> = {};
  posts.forEach((p) => {
    if (!p.domain.startsWith('self.')) {
      domainCounts[p.domain] = (domainCounts[p.domain] || 0) + 1;
    }
  });
  return Object.entries(domainCounts)
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

export function getPostTypeCounts(posts: Post[]): { text: number; link: number; image: number } {
  let text = 0, link = 0, image = 0;
  posts.forEach((p) => {
    if (p.is_self) text++;
    else if (p.post_hint === 'image' || /\.(jpg|jpeg|png|gif)$/i.test(p.url)) image++;
    else link++;
  });
  return { text, link, image };
}

export function getContributors(posts: Post[]): Contributor[] {
  const counts: Record<string, number> = {};
  posts.forEach((p) => {
    if (p.author !== '[deleted]' && p.author !== '[removed]') {
      counts[p.author] = (counts[p.author] || 0) + 1;
    }
  });
  return Object.entries(counts)
    .map(([username, postCount]) => ({ username, postCount }))
    .sort((a, b) => b.postCount - a.postCount)
    .slice(0, 10);
}

export function detectRedFlags(
  posts: Post[],
  about: { rules: unknown[]; public_description: string; description: string; subscribers: number }
): RedFlag[] {
  const flags: RedFlag[] = [];
  const totalPosts = posts.length;
  if (totalPosts === 0) return flags;

  const authorCounts: Record<string, number> = {};
  posts.forEach((p) => {
    if (p.author !== '[deleted]') {
      authorCounts[p.author] = (authorCounts[p.author] || 0) + 1;
    }
  });
  const topAuthor = Object.entries(authorCounts).sort((a, b) => b[1] - a[1])[0];
  if (topAuthor && topAuthor[1] / totalPosts > 0.3) {
    flags.push({ type: 'single_user', message: `Single user dominates: ${topAuthor[0]} posts ${topAuthor[1]} of ${totalPosts} posts` });
  }

  const avgComments = posts.reduce((sum, p) => sum + p.num_comments, 0) / totalPosts;
  if (avgComments < 1) {
    flags.push({ type: 'low_engagement', message: `Low engagement: avg ${avgComments.toFixed(1)} comments per post` });
  }

  const hasRules = about.rules && about.rules.length > 0;
  const hasDescription = (about.public_description && about.public_description.length > 0) ||
    (about.description && about.description.length > 0);
  if (!hasRules && !hasDescription) {
    flags.push({ type: 'no_moderation', message: 'No moderation: missing both rules and description' });
  } else if (!hasRules) {
    flags.push({ type: 'no_moderation', message: 'No rules defined for this subreddit' });
  }

  const newest = Math.max(...posts.map((p) => p.created_utc));
  const oldest = Math.min(...posts.map((p) => p.created_utc));
  const postsPerDay = totalPosts / Math.max((newest - oldest) / 86400, 1);
  // ponytail: large subs (>100k members) aren't ghost towns just because our sample is small
  if (postsPerDay < 0.5 && about.subscribers < 100_000) {
    flags.push({ type: 'ghost_town', message: `Ghost town: only ~${postsPerDay.toFixed(1)} posts per day` });
  }

  return flags;
}

// ponytail: find sibling subs from the same hardcoded category
let _categoriesCache: Record<string, { subs: string[] }> | null = null;
export async function getRelatedSubs(subName: string): Promise<string[]> {
  if (!_categoriesCache) {
    try {
      const resp = await fetch('/data/popular-subreddits.json');
      _categoriesCache = await resp.json();
    } catch {
      return [];
    }
  }
  for (const cat of Object.values(_categoriesCache!)) {
    if (cat.subs.includes(subName)) {
      return cat.subs.filter((s) => s !== subName).slice(0, 5);
    }
  }
  return [];
}

export function getMetricColor(value: number, thresholds: [number, number]): string {
  if (value >= thresholds[0]) return 'text-green';
  if (value >= thresholds[1]) return 'text-yellow';
  return 'text-orange';
}
