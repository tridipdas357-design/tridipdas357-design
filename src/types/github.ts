export type StationLine =
  | 'FULL STACK EXPRESS'
  | 'DSA LOCAL'
  | 'OPEN SOURCE LINE'
  | 'EXPERIMENTAL ROUTE';

export type SignalAspect = 'green' | 'yellow' | 'red';

export interface GitHubProfile {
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

export interface GitHubRepo {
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
}

export interface LanguageStat {
  language: string;
  count: number;
  percentage: number;
  color: string;
}

export interface ReposPayload {
  repos: GitHubRepo[];
  totalStars: number;
  totalForks: number;
  languages: LanguageStat[];
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  weekday: number;
  month: number;
  dayOfMonth: number;
}

export interface ContributionStats {
  total: number;
  activeDays: number;
  longestStreak: number;
  currentStreak: number;
  peakDay: { date: string; count: number } | null;
  averagePerActiveDay: number;
  currentStreakStart: string | null;
  longestStreakRange: { start: string; end: string } | null;
}

export interface ContributionsPayload {
  year: number;
  source: 'github-graphql' | 'github-public' | 'github-contributions-api';
  days: ContributionDay[];
  stats: ContributionStats;
}
