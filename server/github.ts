import type { SignalAspect } from './svgGenerators.ts';

export const DEFAULT_USERNAME = 'tridipdas357-design';
export const DEFAULT_DISPLAY_NAME = 'Tridip Das';
export const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/;
export const CACHE_TTL_MS = 5 * 60 * 1000;
export const MAX_CACHE_ENTRIES = 160;

export interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export const cache = new Map<string, CacheEntry<unknown>>();

export function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlMs = CACHE_TTL_MS): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function parseUsername(raw: unknown): string | null {
  const candidate = typeof raw === 'string' && raw.trim() ? raw.trim() : DEFAULT_USERNAME;
  return GITHUB_USERNAME_RE.test(candidate) ? candidate : null;
}

export function parseSignal(raw: unknown): SignalAspect {
  if (raw === 'yellow' || raw === 'red') return raw;
  return 'green';
}

export function parseYear(raw: unknown): number {
  const currentYear = new Date().getUTCFullYear();
  const n = Number(raw);
  return Number.isInteger(n) && n >= 2008 && n <= currentYear ? n : currentYear;
}

export function sanitizeText(raw: unknown, fallback: string, maxLen = 40): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\r\n]/g, ' ').trim();
  return cleaned ? cleaned.slice(0, maxLen) : fallback;
}

export function getGitHubHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': 'The-Contribution-Express/1.0',
    Accept: 'application/vnd.github+json',
    ...extra,
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export type StationLine =
  | 'FULL STACK EXPRESS'
  | 'DSA LOCAL'
  | 'OPEN SOURCE LINE'
  | 'EXPERIMENTAL ROUTE';

export function classifyRepoLine(repo: {
  name: string;
  description: string | null;
  topics?: string[];
  language: string | null;
  fork: boolean;
}): StationLine {
  const haystack = `${repo.name} ${repo.description ?? ''} ${(repo.topics ?? []).join(' ')}`.toLowerCase();
  const lang = (repo.language ?? '').toLowerCase();

  if (
    /\b(dsa|leetcode|algorithm|algorithms|algo|cp|competitive|striver|neetcode|data-structure|data structures|problem|problems|codeforces|gfg)\b/.test(
      haystack
    )
  ) {
    return 'DSA LOCAL';
  }
  if (
    repo.fork ||
    /\b(open-source|opensource|hacktoberfest|awesome|starter|template|library|sdk|cli|package|plugin|docs|guide)\b/.test(
      haystack
    )
  ) {
    return 'OPEN SOURCE LINE';
  }
  if (
    /\b(fullstack|full-stack|mern|next|nextjs|react|node|express|postgres|mongo|firebase|prisma|ecommerce|chat|dashboard|portfolio|api|saas|app|web|platform|clone|tracker|booking|system)\b/.test(
      haystack
    ) ||
    ['typescript', 'javascript', 'html', 'css'].includes(lang)
  ) {
    return 'FULL STACK EXPRESS';
  }
  return 'EXPERIMENTAL ROUTE';
}

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#38C6B0',
  JavaScript: '#F4A261',
  Python: '#4DA8DA',
  'C++': '#E85D4A',
  C: '#93A4BE',
  Java: '#F08C5A',
  HTML: '#E57A61',
  CSS: '#6C9BF2',
  SCSS: '#D97AA8',
  Go: '#5BD1D7',
  Rust: '#DE8562',
  Shell: '#6AD1A3',
  Jupyter: '#F4A261',
  SQL: '#7FB4E0',
};

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  weekday: number;
  month: number;
  dayOfMonth: number;
}

export function countToLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export function buildContributionStats(days: ContributionDay[], year: number) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const todayIso = new Date().toISOString().slice(0, 10);

  let total = 0;
  let activeDays = 0;
  let peakDay: { date: string; count: number } | null = null;
  let longestStreak = 0;
  let longestStart = '';
  let longestEnd = '';
  let runStreak = 0;
  let runStart = '';

  for (const day of sorted) {
    total += day.count;
    if (day.count > 0) {
      activeDays += 1;
      if (!peakDay || day.count > peakDay.count) {
        peakDay = { date: day.date, count: day.count };
      }
      if (runStreak === 0) runStart = day.date;
      runStreak += 1;
      if (runStreak > longestStreak) {
        longestStreak = runStreak;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      runStreak = 0;
    }
  }

  const relevantDays =
    year === new Date().getUTCFullYear() ? sorted.filter((d) => d.date <= todayIso) : sorted;

  let currentStreak = 0;
  let currentStreakStart: string | null = null;
  for (let i = relevantDays.length - 1; i >= 0; i--) {
    const d = relevantDays[i];
    if (d.count > 0) {
      currentStreak += 1;
      currentStreakStart = d.date;
    } else if (i === relevantDays.length - 1 && year === new Date().getUTCFullYear()) {
      continue;
    } else {
      break;
    }
  }

  return {
    total,
    activeDays,
    longestStreak,
    currentStreak,
    peakDay,
    averagePerActiveDay: activeDays > 0 ? Math.round((total / activeDays) * 10) / 10 : 0,
    currentStreakStart,
    longestStreakRange: longestStreak > 0 ? { start: longestStart, end: longestEnd } : null,
  };
}

export function hydrateDays(rawDays: Array<{ date: string; count: number }>): ContributionDay[] {
  return rawDays
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date))
    .map((d) => {
      const dt = new Date(`${d.date}T00:00:00Z`);
      const count = Math.max(0, Math.floor(Number(d.count) || 0));
      return {
        date: d.date,
        count,
        level: countToLevel(count),
        weekday: dt.getUTCDay(),
        month: dt.getUTCMonth(),
        dayOfMonth: dt.getUTCDate(),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function fetchContributionsGraphQL(username: string, year: number): Promise<ContributionDay[] | null> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) return null;

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: getGitHubHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      query,
      variables: {
        login: username,
        from: `${year}-01-01T00:00:00Z`,
        to: `${year}-12-31T23:59:59Z`,
      },
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return null;

  const json = (await res.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            weeks?: Array<{ contributionDays?: Array<{ date: string; contributionCount: number }> }>;
          };
        };
      };
    };
  };
  const weeks = json.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!weeks?.length) return null;
  const raw: Array<{ date: string; count: number }> = [];
  for (const w of weeks) {
    for (const d of w.contributionDays ?? []) raw.push({ date: d.date, count: d.contributionCount });
  }
  return hydrateDays(raw);
}

export async function fetchContributionsHtml(username: string, year: number): Promise<ContributionDay[] | null> {
  const res = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions?from=${year}-01-01&to=${year}-12-31`,
    {
      headers: { 'User-Agent': 'The-Contribution-Express/1.0', Accept: 'text/html' },
      signal: AbortSignal.timeout(10000),
    }
  );
  if (!res.ok) return null;
  const html = await res.text();

  const countById = new Map<string, number>();
  const tooltipRe = /<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
  let match: RegExpExecArray | null;
  while ((match = tooltipRe.exec(html)) !== null) {
    const id = match[1];
    const text = match[2].replace(/<[^>]+>/g, '').trim();
    if (/^no contributions/i.test(text)) {
      countById.set(id, 0);
    } else {
      const numMatch = text.match(/^([\d,]+)\s+contribution/i);
      if (numMatch) countById.set(id, parseInt(numMatch[1].replace(/,/g, ''), 10));
    }
  }

  const rawDays: Array<{ date: string; count: number }> = [];
  const tdRe = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
  while ((match = tdRe.exec(html)) !== null) {
    const tag = match[0];
    const date = match[1];
    if (!date.startsWith(`${year}-`)) continue;
    const idMatch = tag.match(/id="([^"]+)"/);
    const levelMatch = tag.match(/data-level="(\d)"/);
    const id = idMatch ? idMatch[1] : '';
    let count = id && countById.has(id) ? (countById.get(id) ?? 0) : -1;
    if (count < 0) {
      const directCount = tag.match(/data-count="(\d+)"/);
      if (directCount) count = parseInt(directCount[1], 10);
      else if ((levelMatch ? parseInt(levelMatch[1], 10) : 0) === 0) count = 0;
      else return null;
    }
    rawDays.push({ date, count });
  }
  if (rawDays.length < 300) return null;
  return hydrateDays(rawDays);
}

export async function fetchContributionsFallbackApi(username: string, year: number): Promise<ContributionDay[] | null> {
  const res = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${year}`,
    {
      headers: { 'User-Agent': 'The-Contribution-Express/1.0', Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    }
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    contributions?: Array<{ date: string; count: number }>;
  };
  if (!Array.isArray(json.contributions) || json.contributions.length === 0) return null;
  return hydrateDays(json.contributions);
}

export interface ProfileData {
  login: string;
  name: string;
  avatarUrl: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  htmlUrl: string;
  publicRepos: number;
  publicGists: number;
  followers: number;
  following: number;
  createdAt: string;
  accountYears: number[];
  pullRequestsCount: number | null;
  totalStars: number;
}

export async function loadProfile(username: string): Promise<{ data?: ProfileData; status?: number; error?: string }> {
  const cacheKey = `profile:${username.toLowerCase()}`;
  const cached = getCached<ProfileData>(cacheKey);
  if (cached) return { data: cached };

  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers: getGitHubHeaders(),
    signal: AbortSignal.timeout(10000),
  });
  if (!userRes.ok) {
    return {
      status: userRes.status === 404 ? 404 : 502,
      error:
        userRes.status === 404
          ? `GitHub user "${username}" was not found.`
          : userRes.status === 403
          ? 'GitHub API rate limit reached. Add GITHUB_TOKEN in Settings -> Secrets to raise limits.'
          : 'Unable to load GitHub profile right now.',
    };
  }

  const user = (await userRes.json()) as {
    login: string;
    name: string | null;
    avatar_url: string;
    bio: string | null;
    company: string | null;
    location: string | null;
    blog: string | null;
    html_url: string;
    public_repos: number;
    public_gists: number;
    followers: number;
    following: number;
    created_at: string;
  };

  let pullRequestsCount: number | null = null;
  try {
    const prRes = await fetch(
      `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${username} type:pr`)}&per_page=1`,
      { headers: getGitHubHeaders(), signal: AbortSignal.timeout(6000) }
    );
    if (prRes.ok) {
      const prData = (await prRes.json()) as { total_count?: number };
      if (typeof prData.total_count === 'number') pullRequestsCount = prData.total_count;
    }
  } catch {
    pullRequestsCount = null;
  }

  const createdYear = Math.max(2008, new Date(user.created_at).getUTCFullYear() || 2023);
  const currentYear = new Date().getUTCFullYear();
  const accountYears: number[] = [];
  for (let y = currentYear; y >= createdYear; y--) accountYears.push(y);

  const payload: ProfileData = {
    login: user.login,
    name: user.name || (user.login.toLowerCase() === DEFAULT_USERNAME.toLowerCase() ? DEFAULT_DISPLAY_NAME : user.login),
    avatarUrl: safeExternalUrl(user.avatar_url) ?? '',
    bio: user.bio,
    company: user.company,
    location: user.location,
    blog: safeExternalUrl(user.blog),
    htmlUrl: safeExternalUrl(user.html_url) ?? `https://github.com/${encodeURIComponent(user.login)}`,
    publicRepos: user.public_repos ?? 0,
    publicGists: user.public_gists ?? 0,
    followers: user.followers ?? 0,
    following: user.following ?? 0,
    createdAt: user.created_at,
    accountYears,
    pullRequestsCount,
    totalStars: 0,
  };
  setCached(cacheKey, payload);
  return { data: payload };
}

export interface ReposData {
  repos: Array<{
    id: number;
    name: string;
    fullName: string;
    description: string | null;
    htmlUrl: string;
    homepage: string | null;
    language: string | null;
    stargazersCount: number;
    forksCount: number;
    watchersCount: number;
    openIssuesCount: number;
    topics: string[];
    fork: boolean;
    archived: boolean;
    createdAt: string;
    updatedAt: string;
    pushedAt: string;
    line: StationLine;
  }>;
  totalStars: number;
  totalForks: number;
  languages: Array<{ language: string; count: number; percentage: number; color: string }>;
}

export async function loadRepos(username: string): Promise<{ data?: ReposData; status?: number; error?: string }> {
  const cacheKey = `repos:${username.toLowerCase()}`;
  const cached = getCached<ReposData>(cacheKey);
  if (cached) return { data: cached };

  const repoRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    { headers: getGitHubHeaders(), signal: AbortSignal.timeout(10000) }
  );
  if (!repoRes.ok) {
    return {
      status: repoRes.status === 404 ? 404 : 502,
      error:
        repoRes.status === 403
          ? 'GitHub API rate limit reached while fetching repositories.'
          : 'Unable to load GitHub repositories right now.',
    };
  }

  const rawRepos = (await repoRes.json()) as Array<{
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    homepage: string | null;
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    watchers_count: number;
    open_issues_count: number;
    topics?: string[];
    fork: boolean;
    archived: boolean;
    created_at: string;
    updated_at: string;
    pushed_at: string;
  }>;

  const langCounts = new Map<string, number>();
  let totalStars = 0;
  let totalForks = 0;

  const repos = rawRepos.map((r) => {
    totalStars += r.stargazers_count ?? 0;
    totalForks += r.forks_count ?? 0;
    if (r.language) langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
    return {
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      htmlUrl: safeExternalUrl(r.html_url) ?? `https://github.com/${encodeURIComponent(username)}`,
      homepage: safeExternalUrl(r.homepage),
      language: r.language,
      stargazersCount: r.stargazers_count ?? 0,
      forksCount: r.forks_count ?? 0,
      watchersCount: r.watchers_count ?? 0,
      openIssuesCount: r.open_issues_count ?? 0,
      topics: Array.isArray(r.topics) ? r.topics : [],
      fork: Boolean(r.fork),
      archived: Boolean(r.archived),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      pushedAt: r.pushed_at,
      line: classifyRepoLine(r),
    };
  });

  const totalLangRepos = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
  const languages = Array.from(langCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([language, count]) => ({
      language,
      count,
      percentage: totalLangRepos > 0 ? Math.round((count / totalLangRepos) * 100) : 0,
      color: LANGUAGE_COLORS[language] ?? '#8E9B93',
    }));

  const payload: ReposData = { repos, totalStars, totalForks, languages };
  setCached(cacheKey, payload);
  return { data: payload };
}

export interface ContributionsData {
  year: number;
  source: 'github-graphql' | 'github-public' | 'github-contributions-api';
  days: ContributionDay[];
  stats: ReturnType<typeof buildContributionStats>;
}

export async function loadContributions(
  username: string,
  year: number
): Promise<{ data?: ContributionsData; status?: number; error?: string }> {
  const cacheKey = `contributions:${username.toLowerCase()}:${year}`;
  const cached = getCached<ContributionsData>(cacheKey);
  if (cached) return { data: cached };

  let days: ContributionDay[] | null = null;
  let source: ContributionsData['source'] = 'github-public';

  if (process.env.GITHUB_TOKEN?.trim()) {
    try {
      days = await fetchContributionsGraphQL(username, year);
      if (days) source = 'github-graphql';
    } catch {
      days = null;
    }
  }
  if (!days) {
    try {
      days = await fetchContributionsHtml(username, year);
      if (days) source = 'github-public';
    } catch {
      days = null;
    }
  }
  if (!days) {
    try {
      days = await fetchContributionsFallbackApi(username, year);
      if (days) source = 'github-contributions-api';
    } catch {
      days = null;
    }
  }
  if (!days || days.length === 0) {
    return {
      status: 502,
      error: `Could not retrieve live contribution calendar for ${year}. Please try again shortly.`,
    };
  }

  const payload: ContributionsData = {
    year,
    source,
    days,
    stats: buildContributionStats(days, year),
  };
  setCached(cacheKey, payload);
  return { data: payload };
}

