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
    total,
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

  if (postsPerDay >= 50) return 100;
  if (postsPerDay >= 20) return 80;
  if (postsPerDay >= 10) return 60;
  if (postsPerDay >= 5) return 40;
  if (postsPerDay >= 1) return 20;
  return 5;
}

function calculateEngagement(posts: Post[]): number {
  if (posts.length === 0) return 0;

  const avgComments = posts.reduce((sum, p) => sum + p.num_comments, 0) / posts.length;

  if (avgComments >= 50) return 100;
  if (avgComments >= 20) return 80;
  if (avgComments >= 10) return 60;
  if (avgComments >= 5) return 40;
  if (avgComments >= 2) return 20;
  return 5;
}

function calculateCommunitySize(about: SubredditAbout): number {
  const subs = about.subscribers;
  if (subs >= 1000000) return 100;
  if (subs >= 100000) return 80;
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

  if (avgScore >= 1000) return 100;
  if (avgScore >= 500) return 80;
  if (avgScore >= 100) return 60;
  if (avgScore >= 50) return 40;
  if (avgScore >= 10) return 20;
  return 5;
}

function calculateModeration(about: SubredditAbout): number {
  const hasRules = about.rules && about.rules.length > 0;
  const hasDescription = about.public_description && about.public_description.length > 0;
  const hasTitle = about.title && about.title.length > 0;

  let score = 0;
  if (hasRules) score += 40;
  if (hasDescription) score += 30;
  if (hasTitle) score += 30;

  return Math.min(score, 100);
}

function getLabel(score: number): string {
  if (score >= 80) return 'Healthy';
  if (score >= 60) return 'Active';
  if (score >= 40) return 'Quiet';
  return 'Inactive';
}
