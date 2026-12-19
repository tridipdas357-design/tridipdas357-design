import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderDown,
  BookOpen,
  Search,
  Share2,
  Ticket,
  Loader2,
  AlertTriangle,
  Star,
  GitFork,
  RotateCcw,
} from 'lucide-react';
import type { ContributionsPayload, GitHubProfile, ReposPayload, SignalAspect } from './types/github';
import { PROFILE_CONFIG } from './config/profile';
import { ReadmeAssetCard } from './components/ReadmeAssetCard';
import { TicketGeneratorModal } from './components/TicketGeneratorModal';

type StudioTab = 'preview' | 'markdown' | 'assets' | 'ticket';
type PathMode = 'static' | 'live';

const TRAVEL_CLASSES = [
  'First Class Sleeper',
  'Executive Chair Car',
  'Heritage Coupe',
  'Express General',
] as const;

const WORKFLOW_YAML = `name: Update Contribution Express README

on:
  schedule:
    - cron: "0 0 * * *"
  workflow_dispatch:

permissions:
  contents: write

jobs:
  update-readme:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Refresh SVG banners from live generator
        env:
          APP_URL: \${{ vars.EXPRESS_APP_URL }}
          GH_USER: \${{ github.repository_owner }}
        run: |
          mkdir -p assets
          curl -fsSL "$APP_URL/api/readme/banner.svg?username=$GH_USER" -o assets/banner.svg
          curl -fsSL "$APP_URL/api/readme/track.svg?username=$GH_USER" -o assets/track.svg
          curl -fsSL "$APP_URL/api/readme/engine.svg?username=$GH_USER" -o assets/engine.svg
          curl -fsSL "$APP_URL/api/readme/journey.svg" -o assets/journey.svg
          curl -fsSL "$APP_URL/api/readme/ticket.svg?username=$GH_USER" -o assets/ticket.svg
          curl -fsSL "$APP_URL/api/readme/footer.svg" -o assets/footer.svg
      - name: Commit updated assets
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add assets/
          git diff --staged --quiet || git commit -m "chore: update Contribution Express SVGs"
          git push
`;

const JOURNEY_STOPS = [
  { stop: '01', station: 'The Beginning', code: 'BEG', focus: 'Curiosity sparks the boiler — first steps into web & logic' },
  { stop: '02', station: 'First Lines of Code', code: 'FLC', focus: 'HTML, CSS, JavaScript fundamentals & first pushes' },
  { stop: '03', station: 'DSA Express', code: 'DSA', focus: 'Data structures, algorithms & consistent daily problem solving' },
  { stop: '04', station: 'Full Stack Junction', code: 'FSJ', focus: 'Current Stop — React, TypeScript, Node/Express & full apps' },
  { stop: '05', station: 'Open Source Central', code: 'OSL', focus: 'Clean pull requests, documentation & community collaboration' },
  { stop: '06', station: 'Internship Terminal', code: 'INT', focus: 'Production workflows, reviews & shipping software with a team' },
  { stop: '07', station: 'Software Engineer', code: 'SWE', focus: 'Final destination — scalable, human-centered systems' },
];

export default function App() {
  const currentYear = new Date().getUTCFullYear();

  const [tab, setTab] = useState<StudioTab>('preview');
  const [usernameInput, setUsernameInput] = useState<string>(PROFILE_CONFIG.githubUsername);
  const [username, setUsername] = useState<string>(PROFILE_CONFIG.githubUsername);
  const [trainNumber, setTrainNumber] = useState<string>(PROFILE_CONFIG.trainNumber);
  const [destination, setDestination] = useState<string>(PROFILE_CONFIG.destination);
  const [travelClass, setTravelClass] = useState<string>(TRAVEL_CLASSES[0]);
  const [signal, setSignal] = useState<SignalAspect>('green');
  const [year, setYear] = useState<number>(currentYear);
  const [pathMode, setPathMode] = useState<PathMode>('static');

  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [reposData, setReposData] = useState<ReposPayload | null>(null);
  const [contribData, setContribData] = useState<ContributionsPayload | null>(null);
  const [markdown, setMarkdown] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [copiedReadme, setCopiedReadme] = useState(false);
  const [copiedWorkflow, setCopiedWorkflow] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const loadAll = useCallback(async (targetUser: string, targetYear: number) => {
    const clean = targetUser.trim().replace(/^@/, '');
    if (!clean) return;
    setLoading(true);
    setError(null);

    try {
      const [pRes, rRes, cRes] = await Promise.all([
        fetch(`/api/github/profile?username=${encodeURIComponent(clean)}`),
        fetch(`/api/github/repos?username=${encodeURIComponent(clean)}`),
        fetch(`/api/github/contributions?username=${encodeURIComponent(clean)}&year=${targetYear}`),
      ]);

      if (!pRes.ok) {
        const errJson = (await pRes.json().catch(() => null)) as { error?: string } | null;
        throw new Error(errJson?.error || `Could not find GitHub user "${clean}".`);
      }

      const p = (await pRes.json()) as GitHubProfile;
      const r = rRes.ok ? ((await rRes.json()) as ReposPayload) : null;
      const c = cRes.ok ? ((await cRes.json()) as ContributionsPayload) : null;

      setProfile(p);
      setReposData(r);
      setContribData(c);
      setUsername(p.login);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch GitHub profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll(username, year);
  }, [username, year, loadAll]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      username,
      year: String(year),
      train: trainNumber || '357',
      dest: destination || 'Software Engineer',
      signal,
      mode: pathMode,
    });

    fetch(`/api/readme/markdown?${params.toString()}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to build markdown'))))
      .then((data: { markdown: string }) => setMarkdown(data.markdown))
      .catch(() => {});

    return () => controller.abort();
  }, [username, year, trainNumber, destination, signal, pathMode]);

  const [trackReplayKey, setTrackReplayKey] = useState(1);

  const svgUrls = useMemo(() => {
    const base = new URLSearchParams({
      username,
      year: String(year),
      train: trainNumber || '357',
      dest: destination || 'Software Engineer',
      signal,
      class: travelClass,
      driver:
        username.toLowerCase() === PROFILE_CONFIG.githubUsername.toLowerCase()
          ? 'Tridip Das'
          : profile?.name || username,
    }).toString();

    return {
      banner: `/api/readme/banner.svg?${base}&r=v3`,
      track: `/api/readme/track.svg?${base}&r=snake-${trackReplayKey}`,
      journey: `/api/readme/journey.svg?r=v3`,
      engine: `/api/readme/engine.svg?${base}&r=v3`,
      ticket: `/api/readme/ticket.svg?${base}&r=v3`,
      footer: `/api/readme/footer.svg?${base}&r=v3`,
    };
  }, [username, year, trainNumber, destination, signal, travelClass, profile?.name, trackReplayKey]);

  const handleDownloadFile = async (url: string, filename: string) => {
    const res = await fetch(url);
    const text = await res.text();
    const blob = new Blob([text], { type: 'image/svg+xml;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(objectUrl);
  };

  const handleDownloadAllSvgs = async () => {
    setDownloadingAll(true);
    try {
      const entries: Array<[string, string]> = [
        [svgUrls.banner, 'banner.svg'],
        [svgUrls.track, 'track.svg'],
        [svgUrls.journey, 'journey.svg'],
        [svgUrls.engine, 'engine.svg'],
        [svgUrls.ticket, 'ticket.svg'],
        [svgUrls.footer, 'footer.svg'],
      ];
      for (const [url, file] of entries) {
        await handleDownloadFile(url, file);
        await new Promise((r) => window.setTimeout(r, 180));
      }
    } finally {
      setDownloadingAll(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = 'README.md';
    a.click();
    URL.revokeObjectURL(objectUrl);
  };

  const handleCopyReadme = async () => {
    if (!markdown) return;
    await navigator.clipboard.writeText(markdown);
    setCopiedReadme(true);
    window.setTimeout(() => setCopiedReadme(false), 2000);
  };

  const handleCopyWorkflow = async () => {
    await navigator.clipboard.writeText(WORKFLOW_YAML);
    setCopiedWorkflow(true);
    window.setTimeout(() => setCopiedWorkflow(false), 2000);
  };

  const handleShareTicket = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('ticket', username);
    url.searchParams.set('train', trainNumber || '357');
    url.searchParams.set('dest', destination || 'Software Engineer');
    await navigator.clipboard.writeText(url.toString());
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2200);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = usernameInput.trim().replace(/^@/, '');
    if (clean) setUsername(clean);
  };

  const topRepos = useMemo(
    () =>
      [...(reposData?.repos ?? [])]
        .sort((a, b) => b.stargazersCount - a.stargazersCount)
        .slice(0, 6),
    [reposData?.repos]
  );

  const signalLabel =
    signal === 'green'
      ? 'TEAL CLEAR — Actively coding'
      : signal === 'yellow'
      ? 'COPPER CAUTION — Learning something new'
      : 'CRIMSON HOLD — Taking a break';

  const years =
    profile?.accountYears && profile.accountYears.length > 0
      ? profile.accountYears
      : [currentYear, currentYear - 1];

  return (
    <div className="min-h-screen bg-[#090E1A] text-[#F1F5FA] relative">
      <div className="rail-grain fixed inset-0 z-0" aria-hidden="true" />

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#090E1A]/94 backdrop-blur-md border-b border-[#243354]">
        <div className="mx-auto max-w-[1060px] px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-base sm:text-lg font-bold text-[#F1F5FA] whitespace-nowrap shrink-0"
          >
            Contribution Express
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#93A4BE]" aria-label="README studio views">
            <button
              type="button"
              onClick={() => setTab('preview')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === 'preview' ? 'text-[#F1F5FA] border-[#E85D4A]' : 'border-transparent hover:text-[#F1F5FA]'
              }`}
            >
              Preview
            </button>
            <button
              type="button"
              onClick={() => setTab('markdown')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === 'markdown' ? 'text-[#F1F5FA] border-[#E85D4A]' : 'border-transparent hover:text-[#F1F5FA]'
              }`}
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={() => setTab('assets')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === 'assets' ? 'text-[#F1F5FA] border-[#E85D4A]' : 'border-transparent hover:text-[#F1F5FA]'
              }`}
            >
              SVG Assets
            </button>
            <button
              type="button"
              onClick={() => setTab('ticket')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === 'ticket' ? 'text-[#F1F5FA] border-[#E85D4A]' : 'border-transparent hover:text-[#F1F5FA]'
              }`}
            >
              Ticket
            </button>
          </nav>

          <button
            type="button"
            onClick={handleCopyReadme}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#F1F5FA] bg-[#E85D4A] hover:bg-[#F27665] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {copiedReadme ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy README
              </>
            )}
          </button>
        </div>
      </header>

      <main id="top" className="relative z-10 mx-auto max-w-[1060px] px-4 sm:px-6 py-6 sm:py-8">
        {/* Compact Profile README Controls Toolbar */}
        <section className="mb-5 border border-[#243354] bg-[#0F1729] rounded-md p-4">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-3">
              <label htmlFor="gh-user" className="block text-[11px] font-mono text-[#93A4BE] mb-1">
                GitHub Username
              </label>
              <div className="flex gap-1.5">
                <input
                  id="gh-user"
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Fetch GitHub profile"
                  className="px-2.5 py-1.5 bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] rounded-md text-[#F1F5FA] shrink-0"
                >
                  {loading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="train-no" className="block text-[11px] font-mono text-[#93A4BE] mb-1">
                Train No.
              </label>
              <input
                id="train-no"
                type="text"
                maxLength={8}
                value={trainNumber}
                onChange={(e) => setTrainNumber(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA] tabular-nums"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="dest-input" className="block text-[11px] font-mono text-[#93A4BE] mb-1">
                Destination
              </label>
              <input
                id="dest-input"
                type="text"
                maxLength={28}
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA]"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="sig-select" className="block text-[11px] font-mono text-[#93A4BE] mb-1">
                Signal Status
              </label>
              <select
                id="sig-select"
                value={signal}
                onChange={(e) => setSignal(e.target.value as SignalAspect)}
                className="w-full px-2 py-1.5 text-xs bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA]"
              >
                <option value="green">Teal · Coding</option>
                <option value="yellow">Copper · Learning</option>
                <option value="red">Crimson · Break</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="year-select" className="block text-[11px] font-mono text-[#93A4BE] mb-1">
                Year
              </label>
              <select
                id="year-select"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-2 py-1.5 text-xs font-mono bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA] tabular-nums"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </form>

          {/* Mobile Tab Bar */}
          <div className="flex md:hidden items-center gap-1 mt-4 pt-3 border-t border-[#243354] overflow-x-auto">
            {(['preview', 'markdown', 'assets', 'ticket'] as StudioTab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap shrink-0 ${
                  tab === t ? 'bg-[#162038] text-[#F1F5FA]' : 'text-[#93A4BE]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#E85D4A]">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* GitHub Profile README Preview Frame */}
        <article className="border border-[#243354] bg-[#0B1222] rounded-md overflow-hidden">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#0F1729] border-b border-[#243354] text-xs font-mono">
            <div className="flex items-center gap-2 text-[#93A4BE]">
              <BookOpen className="w-3.5 h-3.5 text-[#4DA8DA]" aria-hidden="true" />
              <span className="text-[#F1F5FA]">{username}</span>
              <span>/</span>
              <span className="text-[#F1F5FA] font-semibold">README.md</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-sans font-medium text-[#F1F5FA] bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] rounded-md transition-colors whitespace-nowrap"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                README.md
              </button>
              <button
                type="button"
                onClick={handleDownloadAllSvgs}
                disabled={downloadingAll}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-sans font-medium text-[#F1F5FA] bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] rounded-md transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <FolderDown className="w-3 h-3" aria-hidden="true" />
                {downloadingAll ? 'Saving…' : '6 SVGs'}
              </button>
            </div>
          </div>

          {/* TAB 1: Rendered GitHub Profile README Preview */}
          {tab === 'preview' && (
            <div className="p-5 sm:p-8 max-w-[940px] mx-auto space-y-8">
              <div>
                <img
                  src={svgUrls.banner}
                  alt={`The Contribution Express banner for @${username}`}
                  className="w-full h-auto block rounded-md"
                />
              </div>

              <section>
                <div className="flex items-center justify-between gap-3 pb-2 mb-4 border-b border-[#1D2B47]">
                  <h2 className="font-display text-xl font-bold text-[#F1F5FA]">
                    01 · Live Contribution Track ({year})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTrackReplayKey((k) => k + 1)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono text-[#C5D2E6] hover:text-[#F1F5FA] bg-[#0F1729] hover:bg-[#162038] border border-[#243354] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3 h-3 text-[#E85D4A]" aria-hidden="true" />
                    Replay
                  </button>
                </div>
                <img
                  key={svgUrls.track}
                  src={svgUrls.track}
                  alt={`365-station GitHub contribution track for @${username}`}
                  className="w-full h-auto block rounded-md"
                />
                <blockquote className="mt-4 pl-4 border-l-2 border-[#E85D4A]/65 text-sm italic text-[#93A4BE]">
                  Every commit is a mile. Every day is a station. Every contribution keeps the train moving.
                </blockquote>
              </section>

              <section>
                <h2 className="font-display text-xl font-bold text-[#F1F5FA] pb-2 mb-4 border-b border-[#1D2B47]">
                  02 · The Coding Journey
                </h2>
                <img
                  src={svgUrls.journey}
                  alt="Railway coding journey route map"
                  className="w-full h-auto block rounded-md mb-4"
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse border border-[#243354]">
                    <thead>
                      <tr className="bg-[#0F1729] text-left">
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA]">Stop</th>
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA]">Station</th>
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA]">Focus</th>
                      </tr>
                    </thead>
                    <tbody>
                      {JOURNEY_STOPS.map((s) => (
                        <tr key={s.stop} className="even:bg-[#0F1729]/60">
                          <td className="px-3.5 py-2 border border-[#243354] font-mono text-xs text-[#F4A261] tabular-nums">
                            {s.stop}
                          </td>
                          <td className="px-3.5 py-2 border border-[#243354] text-[#F1F5FA] whitespace-nowrap">
                            <strong>{s.station}</strong>{' '}
                            <code className="text-xs px-1 py-0.5 bg-[#162038] rounded text-[#4DA8DA]">
                              {s.code}
                            </code>
                          </td>
                          <td className="px-3.5 py-2 border border-[#243354] text-[#C5D2E6]">
                            {s.focus}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="font-display text-xl font-bold text-[#F1F5FA] pb-2 mb-4 border-b border-[#1D2B47]">
                  03 · The Engine Room
                </h2>
                <img
                  src={svgUrls.engine}
                  alt={`Engine room gauges and language breakdown for @${username}`}
                  className="w-full h-auto block rounded-md"
                />
              </section>

              <section>
                <h2 className="font-display text-xl font-bold text-[#F1F5FA] pb-2 mb-4 border-b border-[#1D2B47]">
                  04 · Repository Stations
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse border border-[#243354]">
                    <thead>
                      <tr className="bg-[#0F1729] text-left">
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA]">Station</th>
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA]">Line</th>
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA]">Language</th>
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA] text-center">Stars</th>
                        <th className="px-3.5 py-2 border border-[#243354] font-semibold text-[#F1F5FA] text-center">Forks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topRepos.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-[#93A4BE]">
                            {loading ? 'Loading repositories from GitHub…' : 'No public repositories found.'}
                          </td>
                        </tr>
                      ) : (
                        topRepos.map((r) => (
                          <tr key={r.id} className="even:bg-[#0F1729]/60">
                            <td className="px-3.5 py-2.5 border border-[#243354]">
                              <a
                                href={r.htmlUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-[#4DA8DA] hover:text-[#7AC6F0] hover:underline inline-flex items-center gap-1"
                              >
                                {r.name}
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                              </a>
                              <p className="text-xs text-[#93A4BE] mt-0.5 line-clamp-1">
                                {r.description || 'Repository station on GitHub'}
                              </p>
                            </td>
                            <td className="px-3.5 py-2.5 border border-[#243354] font-mono text-[11px] text-[#C5D2E6] whitespace-nowrap">
                              {r.line}
                            </td>
                            <td className="px-3.5 py-2.5 border border-[#243354] text-xs text-[#C5D2E6] whitespace-nowrap">
                              {r.language || 'Mixed'}
                            </td>
                            <td className="px-3.5 py-2.5 border border-[#243354] text-center font-mono text-xs text-[#F4A261] tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Star className="w-3 h-3" aria-hidden="true" />
                                {r.stargazersCount}
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5 border border-[#243354] text-center font-mono text-xs text-[#93A4BE] tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <GitFork className="w-3 h-3" aria-hidden="true" />
                                {r.forksCount}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h2 className="font-display text-xl font-bold text-[#F1F5FA] pb-2 mb-4 border-b border-[#1D2B47]">
                  05 · Railway Boarding Pass & Current Signal
                </h2>
                <p className="text-sm text-[#C5D2E6] mb-4">
                  <strong>Current Dispatch:</strong>{' '}
                  <code className="text-xs px-1.5 py-0.5 bg-[#0F1729] border border-[#243354] rounded text-[#38C6B0]">
                    {signalLabel}
                  </code>
                </p>
                <div className="max-w-[780px] mx-auto">
                  <img
                    src={svgUrls.ticket}
                    alt={`Vintage railway boarding pass for @${username}`}
                    className="w-full h-auto block rounded-md"
                  />
                </div>
              </section>

              <footer className="pt-2 text-center space-y-5">
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#4DA8DA]">
                  <a href={`https://github.com/${encodeURIComponent(username)}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    GitHub
                  </a>
                  <span className="text-[#4B6186]" aria-hidden="true">·</span>
                  <a href="mailto:tridipdas357@gmail.com" className="hover:underline">
                    Email
                  </a>
                  <span className="text-[#4B6186]" aria-hidden="true">·</span>
                  <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:underline">
                    LinkedIn
                  </a>
                </div>
                <img
                  src={svgUrls.footer}
                  alt="The Journey Never Ends animated railway tunnel footer"
                  className="w-full h-auto block rounded-md"
                />
              </footer>
            </div>
          )}

          {/* TAB 2: Copy-Ready Raw README.md */}
          {tab === 'markdown' && (
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#0F1729] border border-[#243354] rounded-md">
                  <button
                    type="button"
                    onClick={() => setPathMode('static')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                      pathMode === 'static' ? 'bg-[#E85D4A] text-[#F1F5FA]' : 'text-[#93A4BE] hover:text-[#F1F5FA]'
                    }`}
                  >
                    Static ./assets/*.svg
                  </button>
                  <button
                    type="button"
                    onClick={() => setPathMode('live')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                      pathMode === 'live' ? 'bg-[#E85D4A] text-[#F1F5FA]' : 'text-[#93A4BE] hover:text-[#F1F5FA]'
                    }`}
                  >
                    Live API URLs
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyReadme}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#F1F5FA] bg-[#E85D4A] hover:bg-[#F27665] rounded-md transition-colors"
                  >
                    {copiedReadme ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedReadme ? 'Copied!' : 'Copy Markdown'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadMarkdown}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F1F5FA] bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] rounded-md transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#93A4BE]">
                {pathMode === 'static'
                  ? 'Recommended for GitHub: save the 6 SVG files from the SVG Assets tab into your profile repo under assets/ and commit this README.md.'
                  : 'Uses live hosted SVG endpoints so GitHub Camo fetches fresh stats automatically when your server URL is publicly deployed.'}
              </p>

              <pre className="p-4 bg-[#070B14] border border-[#243354] rounded-md text-xs font-mono text-[#E3ECF8] overflow-x-auto leading-relaxed max-h-[640px] overflow-y-auto">
                <code>{markdown || 'Generating README.md…'}</code>
              </pre>
            </div>
          )}

          {/* TAB 3: Downloadable Static SVGs & GitHub Actions Setup */}
          {tab === 'assets' && (
            <div className="p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1D2B47]">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#F1F5FA]">
                    Ready-to-Commit SVG Assets
                  </h2>
                  <p className="text-xs text-[#93A4BE] mt-1">
                    Commit these 6 self-contained animated SVGs into <code className="text-[#4DA8DA]">{username}/{username}/assets/</code> so your GitHub Profile README works natively with zero external dependencies.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadAllSvgs}
                  disabled={downloadingAll}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#F1F5FA] bg-[#E85D4A] hover:bg-[#F27665] rounded-md transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  <FolderDown className="w-4 h-4" />
                  {downloadingAll ? 'Downloading…' : 'Download All 6 SVGs'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ReadmeAssetCard
                  filename="banner.svg"
                  title="Departure Station Banner"
                  description="Animated steam locomotive, live signal & departure stats"
                  url={svgUrls.banner}
                  onDownload={handleDownloadFile}
                />
                <ReadmeAssetCard
                  filename="track.svg"
                  title="365-Station Contribution Track"
                  description="Real heatmap, copper peak stations & moving train"
                  url={svgUrls.track}
                  onDownload={handleDownloadFile}
                />
                <ReadmeAssetCard
                  filename="journey.svg"
                  title="Coding Journey Route Map"
                  description="7-stop schematic railway timeline"
                  url={svgUrls.journey}
                  onDownload={handleDownloadFile}
                />
                <ReadmeAssetCard
                  filename="engine.svg"
                  title="Engine Room Gauges"
                  description="Teal, cobalt & crimson gauges + language fuel mix"
                  url={svgUrls.engine}
                  onDownload={handleDownloadFile}
                />
                <ReadmeAssetCard
                  filename="ticket.svg"
                  title="Vintage Boarding Pass"
                  description="Customized GitHub pass with barcode & crimson seal"
                  url={svgUrls.ticket}
                  onDownload={handleDownloadFile}
                />
                <ReadmeAssetCard
                  filename="footer.svg"
                  title="Tunnel Departure Footer"
                  description="Final destination sign with train entering stone tunnel"
                  url={svgUrls.footer}
                  onDownload={handleDownloadFile}
                />
              </div>

              <div className="pt-4 border-t border-[#1D2B47] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-display text-sm font-bold text-[#F1F5FA]">
                    <FileCode2 className="w-4 h-4 text-[#E85D4A]" />
                    Optional Auto-Refresh Workflow
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyWorkflow}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F1F5FA] bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] rounded-md"
                  >
                    {copiedWorkflow ? <Check className="w-3.5 h-3.5 text-[#38C6B0]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedWorkflow ? 'Copied YAML' : 'Copy Workflow'}
                  </button>
                </div>
                <p className="text-xs text-[#93A4BE]">
                  Save as <code className="text-[#4DA8DA]">.github/workflows/update-readme.yml</code> and set repository variable <code className="text-[#4DA8DA]">EXPRESS_APP_URL</code> to your deployed server URL so GitHub commits fresh SVG stats nightly.
                </p>
                <pre className="p-4 bg-[#070B14] border border-[#243354] rounded-md text-xs font-mono text-[#C5D2E6] overflow-x-auto leading-relaxed">
                  <code>{WORKFLOW_YAML}</code>
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: Ticket Generator Studio */}
          {tab === 'ticket' && (
            <div className="p-5 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#1D2B47]">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#F1F5FA]">
                    Vintage Boarding Pass Generator
                  </h2>
                  <p className="text-xs text-[#93A4BE] mt-1">
                    Type any GitHub username above to issue a customized boarding pass SVG for any README, or open the full PNG exporter modal.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={travelClass}
                    onChange={(e) => setTravelClass(e.target.value)}
                    aria-label="Travel class"
                    className="px-2.5 py-2 text-xs bg-[#0F1729] border border-[#243354] rounded-md text-[#F1F5FA]"
                  >
                    {TRAVEL_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDownloadFile(svgUrls.ticket, `boarding-pass-${username}.svg`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F1F5FA] bg-[#E85D4A] hover:bg-[#F27665] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    SVG
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F1F5FA] bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] rounded-md transition-colors whitespace-nowrap"
                  >
                    <Ticket className="w-3.5 h-3.5 text-[#F4A261]" />
                    PNG Studio
                  </button>
                  <button
                    type="button"
                    onClick={handleShareTicket}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F1F5FA] bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] rounded-md transition-colors whitespace-nowrap"
                  >
                    {copiedShare ? <Check className="w-3.5 h-3.5 text-[#38C6B0]" /> : <Share2 className="w-3.5 h-3.5" />}
                    {copiedShare ? 'Copied' : 'Share'}
                  </button>
                </div>
              </div>

              <div className="max-w-[820px] mx-auto">
                <img
                  src={svgUrls.ticket}
                  alt={`Boarding pass for @${username}`}
                  className="w-full h-auto block rounded-md shadow-xl"
                />
              </div>
            </div>
          )}
        </article>
      </main>

      <TicketGeneratorModal
        open={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        defaultProfile={profile}
        defaultReposData={reposData}
        defaultContributions={contribData}
        initialParams={{
          username,
          trainNumber,
          destination,
          travelClass,
        }}
      />
    </div>
  );
}
