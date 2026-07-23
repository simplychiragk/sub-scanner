import type { SubredditAbout, Post, UserProfile, SearchResult } from './types';

// ponytail: Sylvia API default format uses different field names than Reddit's native API.
// This normalizer maps both naming conventions to our Post type.
function normalizePost(raw: Record<string, unknown>): Post {
  return {
    id: String(raw.id ?? ''),
    title: String(raw.title ?? ''),
    author: String(raw.author ?? ''),
    score: Number(raw.score ?? raw.upvotes ?? 0),
    num_comments: Number(raw.num_comments ?? raw.comments ?? 0),
    created_utc: Number(raw.created_utc ?? 0),
    permalink: String(raw.permalink ?? ''),
    url: String(raw.url ?? ''),
    domain: String(raw.domain ?? ''),
    is_self: Boolean(raw.is_self ?? raw.is_self_post ?? false),
    post_hint: raw.post_hint as string | undefined,
    selftext: raw.selftext as string | undefined,
    upvote_ratio: raw.upvote_ratio as number | undefined,
    total_awards_received: Number(raw.total_awards_received ?? raw.awards ?? 0),
    crosspost_parent: raw.crosspost_parent as string | undefined,
    thumbnail: raw.thumbnail as string | undefined,
  };
}

function normalizeAbout(raw: Record<string, unknown>): SubredditAbout {
  // ponytail: rules may come as rules[], community_rules[], or community_rules.rules[]
  let rules: SubredditAbout['rules'] = [];
  const rawRules = raw.rules ?? raw.community_rules ?? raw.communityRules ?? raw.rules_list;
  if (Array.isArray(rawRules)) {
    rules = rawRules as SubredditAbout['rules'];
  } else if (rawRules && typeof rawRules === 'object') {
    const nested = (rawRules as Record<string, unknown>).rules;
    if (Array.isArray(nested)) rules = nested as SubredditAbout['rules'];
  }

  return {
    display_name: String(raw.display_name ?? raw.name ?? ''),
    title: String(raw.title ?? ''),
    public_description: String(raw.public_description ?? raw.publicDescription ?? raw.description_html ?? ''),
    description: String(raw.description ?? ''),
    subscribers: Number(raw.subscribers ?? raw.members ?? 0),
    accounts_active: Number(raw.accounts_active ?? raw.activeUsers ?? 0),
    created_utc: Number(raw.created_utc ?? 0),
    rules,
    over18: Boolean(raw.over18 ?? raw.nsfw ?? false),
    lang: String(raw.lang ?? raw.language ?? 'en'),
  };
}

function normalizeUser(raw: Record<string, unknown>): UserProfile {
  return {
    name: String(raw.name ?? raw.username ?? ''),
    link_karma: Number(raw.link_karma ?? raw.karma ?? 0),
    comment_karma: Number(raw.comment_karma ?? 0),
    total_karma: Number(raw.total_karma ?? 0),
    created_utc: Number(raw.created_utc ?? 0),
    is_gold: Boolean(raw.is_gold ?? raw.gold ?? false),
    is_mod: Boolean(raw.is_mod ?? raw.mod ?? false),
    has_verified_email: Boolean(raw.has_verified_email ?? raw.verifiedEmail ?? false),
  };
}

const BASE_URL = 'https://api.sylvia-api.com';
const FREE_TIER_LIMIT = 1000;
const STORAGE_KEY = 'sylvia_api_key';

let requestCount = 0;

export function getApiKey(): string {
  return localStorage.getItem(STORAGE_KEY) || '';
}

export function setApiKey(key: string): void {
  localStorage.setItem(STORAGE_KEY, key);
}

export function clearApiKey(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getRequestCount(): number {
  return requestCount;
}

export function getRemainingRequests(): number {
  return Math.max(0, FREE_TIER_LIMIT - requestCount);
}

async function sylviaFetch<T>(endpoint: string, apiKey: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'X-API-KEY': apiKey,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error ${response.status}: ${errorText}`);
  }

  requestCount++;
  return response.json();
}

export async function getSubredditAbout(sub: string, apiKey: string): Promise<SubredditAbout> {
  const raw = await sylviaFetch<Record<string, unknown>>(`/v1/reddit/r/${sub}/about`, apiKey);
  // ponytail: Sylvia may return { data: {...} } or the object directly
  const obj = (raw.data ?? raw) as Record<string, unknown>;
  return normalizeAbout(obj);
}

export async function getSubredditPosts(
  sub: string,
  endpoint: 'hot' | 'new' | 'top' | 'rising',
  apiKey: string,
  time?: string
): Promise<Post[]> {
  let url = `/v1/reddit/r/${sub}/${endpoint}?limit=25`;
  if (endpoint === 'top' && time) {
    url += `&time=${time}`;
  }
  const raw = await sylviaFetch<Record<string, unknown>>(url, apiKey);
  // ponytail: Sylvia may return { data: { posts: [...] } } or [...] directly
  const data = raw.data as Record<string, unknown> | undefined;
  const posts = (data?.posts ?? data ?? raw) as Record<string, unknown>[];
  return Array.isArray(posts) ? posts.map(normalizePost) : [];
}

export async function getUserProfile(username: string, apiKey: string): Promise<UserProfile> {
  const raw = await sylviaFetch<Record<string, unknown>>(`/v1/reddit/u/${username}/about`, apiKey);
  const obj = (raw.data ?? raw) as Record<string, unknown>;
  return normalizeUser(obj);
}

export async function searchSubreddits(query: string, apiKey: string): Promise<SearchResult[]> {
  const raw = await sylviaFetch<Record<string, unknown>>(
    `/v1/reddit/search?q=${encodeURIComponent(query)}&limit=25`,
    apiKey
  );
  const data = raw.data as Record<string, unknown> | undefined;
  const posts = (data?.posts ?? data ?? raw) as Record<string, unknown>[];
  if (!Array.isArray(posts)) return [];
  const seen = new Set<string>();
  const results: SearchResult[] = [];
  for (const p of posts) {
    const name = String(p.subreddit ?? '');
    if (name && !seen.has(name)) {
      seen.add(name);
      results.push({ name });
    }
  }
  return results;
}

export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/v1/reddit/r/all/hot?limit=1`, {
      headers: { 'X-API-KEY': apiKey },
    });
    return response.ok;
  } catch {
    return false;
  }
}
