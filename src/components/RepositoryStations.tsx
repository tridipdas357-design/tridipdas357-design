import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, GitFork, Search, Star, RefreshCw, AlertTriangle } from 'lucide-react';
import type { GitHubRepo, StationLine } from '../types/github';
import { STATION_LINES } from '../config/profile';
import { formatRelativeDate, makeRepoStationCode, safeHref } from '../utils/format';

interface RepositoryStationsProps {
  repos: GitHubRepo[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function RepositoryStations({
  repos,
  loading,
  error,
  onRetry,
}: RepositoryStationsProps) {
  const [selectedLine, setSelectedLine] = useState<'ALL' | StationLine>('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'stars' | 'name'>('updated');

  const lineCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: repos.length };
    STATION_LINES.forEach((l) => {
      if (l.key !== 'ALL') counts[l.key] = 0;
    });
    repos.forEach((r) => {
      counts[r.line] = (counts[r.line] ?? 0) + 1;
    });
    return counts;
  }, [repos]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return repos
      .filter((r) => (selectedLine === 'ALL' ? true : r.line === selectedLine))
      .filter((r) =>
        q
          ? r.name.toLowerCase().includes(q) ||
            (r.description ?? '').toLowerCase().includes(q) ||
            (r.language ?? '').toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => {
        if (sortBy === 'stars') return b.stargazersCount - a.stargazersCount;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return new Date(b.pushedAt || b.updatedAt).getTime() - new Date(a.pushedAt || a.updatedAt).getTime();
      });
  }, [repos, selectedLine, search, sortBy]);

  return (
    <section
      id="repositories"
      className="relative py-20 sm:py-28 bg-[#0B0D0C] border-b border-[#F2EAD9]/10"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#F2EAD9]/12">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-[#D9A441]">
              03. Destination Directory
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#F2EAD9]"
              style={{ textWrap: 'balance' }}
            >
              Repository Stations
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#ABA393] leading-relaxed">
              Live public repositories organized across four railway lines. Each ticket links directly to its destination on GitHub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="relative flex items-center">
              <Search className="w-4 h-4 text-[#7E7A70] absolute left-3 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stations…"
                aria-label="Search repositories"
                className="pl-9 pr-3 py-2 text-xs bg-[#141A17] border border-[#F2EAD9]/15 focus:border-[#D9A441] focus:outline-none rounded text-[#F2EAD9] placeholder:text-[#7E7A70] w-52"
              />
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'updated' | 'stars' | 'name')}
              aria-label="Sort repositories"
              className="px-3 py-2 text-xs bg-[#141A17] border border-[#F2EAD9]/15 focus:border-[#D9A441] focus:outline-none rounded text-[#F2EAD9]"
            >
              <option value="updated">Recently Updated</option>
              <option value="stars">Most Stars</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Railway Line Filter Bar */}
        <div
          className="flex items-center gap-2 overflow-x-auto track-scroll py-5"
          role="tablist"
          aria-label="Filter repositories by railway line"
        >
          {STATION_LINES.map((line) => {
            const active = selectedLine === line.key;
            return (
              <button
                key={line.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLine(line.key)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'bg-[#1E4335] text-[#F2EAD9] border-[#3FB584]/60'
                    : 'bg-[#121715] text-[#ABA393] border-[#F2EAD9]/12 hover:text-[#F2EAD9]'
                }`}
              >
                {line.label}{' '}
                <span className="font-mono text-[11px] opacity-75 ml-1">
                  {lineCounts[line.key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Repository Ticket Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-52 rounded-sm border border-[#F2EAD9]/10 bg-[#121815] p-5 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="py-16 border border-[#F2EAD9]/12 bg-[#111614] rounded-sm text-center px-6">
            <AlertTriangle className="w-7 h-7 text-[#C93B3B] mx-auto" aria-hidden="true" />
            <p className="mt-3 text-sm text-[#F2EAD9]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F2EAD9] bg-[#161D1A] hover:bg-[#1E4335] border border-[#F2EAD9]/20 rounded transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Retry Fetch
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 border border-[#F2EAD9]/12 bg-[#111614] rounded-sm text-center px-6">
            <p className="font-display text-xl text-[#F2EAD9]">No stations match this line</p>
            <p className="mt-2 text-sm text-[#ABA393]">
              Try switching to All Lines or clearing your search query.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedLine('ALL');
                setSearch('');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-[#0B0D0C] bg-[#D9A441] hover:bg-[#F0BE59] rounded transition-colors"
            >
              Show All Stations
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-2">
            {filtered.map((repo, idx) => {
              const lineMeta = STATION_LINES.find((l) => l.key === repo.line) ?? STATION_LINES[0];
              const code = makeRepoStationCode(repo.name);
              const repoHref = safeHref(repo.htmlUrl);
              const liveHref = safeHref(repo.homepage);

              return (
                <motion.article
                  key={repo.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                  className="group flex flex-col justify-between bg-[#121715] border border-[#F2EAD9]/12 hover:border-[#D9A441]/55 rounded-sm p-5 transition-colors"
                >
                  <div>
                    {/* Quiet single-line ticket header */}
                    <div className="flex items-center justify-between gap-3 text-xs font-mono">
                      <span style={{ color: lineMeta.accent }}>
                        {lineMeta.shortCode} · {lineMeta.label}
                      </span>
                      <span className="text-[#7E7A70] tabular-nums">
                        {code}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-semibold text-[#F2EAD9] group-hover:text-[#F0BE59] transition-colors break-words">
                      {repo.name}
                    </h3>

                    <p className="mt-2 text-sm text-[#ABA393] leading-relaxed line-clamp-3 min-h-[3.75rem]">
                      {repo.description || 'Active repository destination on GitHub.'}
                    </p>
                  </div>

                  <div>
                    {/* Perforated vintage ticket divider */}
                    <div className="my-4 border-t border-dashed border-[#F2EAD9]/15" />

                    {/* Unboxed clean metadata */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#ABA393] font-mono tabular-nums">
                      <span>{repo.language || 'Mixed'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3 h-3 text-[#D9A441]" aria-hidden="true" />
                        {repo.stargazersCount}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3 h-3" aria-hidden="true" />
                        {repo.forksCount}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeDate(repo.pushedAt || repo.updatedAt)}</span>
                    </div>

                    <div className="mt-4 flex items-center gap-4 text-xs font-medium">
                      {repoHref && (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#F2EAD9] hover:text-[#F0BE59] transition-colors whitespace-nowrap"
                        >
                          GitHub Repo
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#3FB584] hover:text-[#7BE8B8] transition-colors whitespace-nowrap"
                        >
                          Live Route
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
