import type { HealthScore, Post, SubredditAbout } from './types';

export function calculateHealthScore(
  about: SubredditAbout,
  posts: Post[]
): HealthScore {
  const activityScore = calculateActivity(posts);
  const engagementScore = calculateEngagement(posts);
  const communitySizeScore = calculateCommunitySize(about);
  const recencyScore = calculateRecency(posts);
  const qualityScore = calculateQuality(posts);
  const moderationScore = calculateModeration(about);

  const total = Math.round(
    activityScore * 0.25 +
    engagementScore * 0.25 +
    communitySizeScore * 0.15 +
    recencyScore * 0.15 +
    qualityScore * 0.10 +
    moderationScore * 0.10
  );

  return {
    total: Math.min(total, 100),
    activity: activityScore,
    engagement: engagementScore,
    communitySize: communitySizeScore,
    recency: recencyScore,
    quality: qualityScore,
    moderation: moderationScore,
    label: getLabel(total),
  };
}

function calculateActivity(posts: Post[]): number {
  if (posts.length === 0) return 0;

  const oldest = Math.min(...posts.map((p) => p.created_utc));
  const newest = Math.max(...posts.map((p) => p.created_utc));
  const timeSpanDays = Math.max((newest - oldest) / 86400, 1);
  const postsPerDay = posts.length / timeSpanDays;

  // ponytail: tuned so 1 post/day = 50, 5/day = 80, 10+/day = 100
  if (postsPerDay >= 10) return 100;
  if (postsPerDay >= 5) return 80;
  if (postsPerDay >= 2) return 60;
  if (postsPerDay >= 1) return 50;
  if (postsPerDay >= 0.5) return 30;
  return 10;
}

function calculateEngagement(posts: Post[]): number {
  if (posts.length === 0) return 0;

  const avgComments = posts.reduce((sum, p) => sum + p.num_comments, 0) / posts.length;

  // ponytail: 10+ avg comments = great engagement
  if (avgComments >= 20) return 100;
  if (avgComments >= 10) return 80;
  if (avgComments >= 5) return 60;
  if (avgComments >= 2) return 40;
  if (avgComments >= 1) return 20;
  return 5;
}

function calculateCommunitySize(about: SubredditAbout): number {
  const subs = about.subscribers;
  if (subs >= 1000000) return 100;
  if (subs >= 500000) return 90;
  if (subs >= 100000) return 80;
  if (subs >= 50000) return 70;
  if (subs >= 10000) return 60;
  if (subs >= 1000) return 40;
  if (subs >= 100) return 20;
  return 5;
}

function calculateRecency(posts: Post[]): number {
  if (posts.length === 0) return 0;

  const newest = Math.max(...posts.map((p) => p.created_utc));
  const hoursAgo = (Date.now() / 1000 - newest) / 3600;

  if (hoursAgo <= 1) return 100;
  if (hoursAgo <= 6) return 80;
  if (hoursAgo <= 24) return 60;
  if (hoursAgo <= 72) return 40;
  if (hoursAgo <= 168) return 20;
  return 5;
}

function calculateQuality(posts: Post[]): number {
  if (posts.length === 0) return 0;

  const avgScore = posts.reduce((sum, p) => sum + p.score, 0) / posts.length;

  // ponytail: 50+ avg score is solid
  if (avgScore >= 500) return 100;
  if (avgScore >= 200) return 80;
  if (avgScore >= 50) return 60;
  if (avgScore >= 20) return 40;
  if (avgScore >= 5) return 20;
  return 5;
}

function calculateModeration(about: SubredditAbout): number {
  const hasRules = about.rules && about.rules.length > 0;
  const hasDescription = (about.public_description && about.public_description.length > 0) ||
    (about.description && about.description.length > 0);

  let score = 0;
  if (hasRules) score += 50;
  if (hasDescription) score += 50;
  return score;
}

function getLabel(score: number): string {
  if (score >= 75) return 'Healthy';
  if (score >= 55) return 'Active';
  if (score >= 35) return 'Quiet';
  return 'Inactive';
}
