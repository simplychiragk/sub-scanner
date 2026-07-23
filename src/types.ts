export interface SubredditAbout {
  display_name: string;
  title: string;
  public_description: string;
  description: string;
  subscribers: number;
  accounts_active: number;
  created_utc: number;
  rules: Rule[];
  over18: boolean;
  lang: string;
}

export interface Rule {
  short_name: string;
  description: string;
}

export interface Post {
  id: string;
  title: string;
  author: string;
  score: number;
  num_comments: number;
  created_utc: number;
  permalink: string;
  url: string;
  domain: string;
  is_self: boolean;
  post_hint?: string;
  selftext?: string;
  upvote_ratio?: number;
  total_awards_received: number;
  crosspost_parent?: string;
  thumbnail?: string;
}

export interface UserProfile {
  name: string;
  link_karma: number;
  comment_karma: number;
  total_karma: number;
  created_utc: number;
  is_gold: boolean;
  is_mod: boolean;
  has_verified_email: boolean;
}

export interface Contributor {
  username: string;
  postCount: number;
  profile?: UserProfile;
}

export interface PostAnalysisData {
  postsPerDay: number;
  avgScore: number;
  medianScore: number;
  avgComments: number;
  medianComments: number;
  textPosts: number;
  linkPosts: number;
  imagePosts: number;
  topDomains: { domain: string; count: number }[];
  scoreDistribution: { range: string; count: number }[];
  timeDistribution: { hour: number; count: number }[];
  posts: Post[];
  totalFetched: number;
}

export interface EngagementData {
  commentRatio: number;
  avgUpvoteRatio: number;
  crossposts: number;
  totalAwards: number;
}

export interface RedFlag {
  type: 'single_user' | 'low_engagement' | 'no_moderation' | 'nsfw_surprise' | 'ghost_town';
  message: string;
}

export interface HealthScore {
  total: number;
  activity: number;
  engagement: number;
  communitySize: number;
  recency: number;
  quality: number;
  moderation: number;
  label: string;
}

export interface SubredditScanResult {
  about: SubredditAbout;
  posts: PostAnalysisData;
  engagement: EngagementData;
  contributors: Contributor[];
  redFlags: RedFlag[];
  healthScore: HealthScore;
  relatedSubs: string[];
}

export interface SubredditCategory {
  label: string;
  icon: string;
  subs: string[];
}

export type View = 'landing' | 'category' | 'scan' | 'comparison' | 'settings' | 'search';

export interface AppState {
  view: View;
  apiKey: string;
  selectedCategory?: string;
  scanResult?: SubredditScanResult;
  compareResult?: SubredditScanResult;
  compareWith?: string;
  toasts: Toast[];
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface SearchResult {
  name: string;
  title?: string;
  description?: string;
  members?: number;
}
