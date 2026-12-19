/**
 * Regenerates README.md and every SVG in /assets.
 *
 *   GITHUB_TOKEN=... npx tsx scripts/build-readme.ts
 *
 * Data comes live from GitHub. If GitHub is unreachable or rate-limited, the last
 * successful run (data/snapshot.json) is used so the profile never breaks.
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_USERNAME,
  loadContributions,
  loadProfile,
  loadRepos,
  type ContributionsData,
  type ProfileData,
  type ReposData,
} from '../server/github.ts';
import {
  renderBannerSvg,
  renderContributionTrackSvg,
  renderEngineSvg,
  renderFooterSvg,
  renderJourneySvg,
  renderStackSvg,
  renderTicketSvg,
} from '../server/svgGenerators.ts';
import { outlineText } from '../server/outlineText.ts';
import { buildReadme } from '../server/readme.ts';
import { PROFILE_CONFIG } from '../src/config/profile.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const snapshotPath = path.join(root, 'data', 'snapshot.json');
const username = process.env.GH_USERNAME?.trim() || DEFAULT_USERNAME;
const year = new Date().getUTCFullYear();

interface Snapshot {
  profile: ProfileData;
  repos: ReposData;
  contributions: ContributionsData;
}

async function loadLive(): Promise<Snapshot | null> {
  try {
    const [p, r, c] = await Promise.all([loadProfile(username), loadRepos(username), loadContributions(username, year)]);
    if (p.data && r.data && c.data) return { profile: p.data, repos: r.data, contributions: c.data };
    console.warn('Live fetch incomplete:', p.error ?? r.error ?? c.error ?? 'unknown');
  } catch (err) {
    console.warn('Live fetch failed:', (err as Error).message);
  }
  return null;
}

function readSnapshot(): Snapshot | null {
  try {
    return JSON.parse(fs.readFileSync(snapshotPath, 'utf8')) as Snapshot;
  } catch {
    return null;
  }
}

function write(rel: string, content: string): void {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log(`  wrote ${rel} (${(Buffer.byteLength(content) / 1024).toFixed(1)} KB)`);
}

async function main() {
  const live = await loadLive();
  const data = live ?? readSnapshot();
  if (!data) throw new Error('No live data and no data/snapshot.json to fall back on.');
  console.log(live ? 'Using live GitHub data' : 'Using cached snapshot (GitHub unavailable)');
  if (live) write('data/snapshot.json', JSON.stringify(live, null, 2));

  const { profile, repos, contributions } = data;
  const common = {
    trainNumber: PROFILE_CONFIG.trainNumber,
    trainName: PROFILE_CONFIG.trainName,
    destination: PROFILE_CONFIG.destination,
  };

  const svgs: Record<string, string> = {
    banner: renderBannerSvg({
      profile,
      totalContributions: contributions.stats.total,
      year: contributions.year,
      signal: PROFILE_CONFIG.defaultSignal,
      ...common,
    }),
    track: renderContributionTrackSvg({
      username,
      year: contributions.year,
      days: contributions.days,
      stats: contributions.stats,
    }),
    engine: renderEngineSvg({
      profile,
      stats: contributions.stats,
      totalStars: repos.totalStars,
      languages: repos.languages,
      year: contributions.year,
    }),
    journey: renderJourneySvg(),
    stack: renderStackSvg(),
    ticket: renderTicketSvg({
      profile,
      totalStars: repos.totalStars,
      contributions: contributions.stats.total,
      longestStreak: contributions.stats.longestStreak,
      year: contributions.year,
      travelClass: 'First Class Sleeper',
      originCode: PROFILE_CONFIG.originCode,
      destinationCode: PROFILE_CONFIG.destinationCode,
      ...common,
    }),
    footer: renderFooterSvg(profile.name, PROFILE_CONFIG.trainNumber),
  };

  for (const [name, svg] of Object.entries(svgs)) write(`assets/${name}.svg`, outlineText(svg));
  write('README.md', buildReadme({ username, profile, repos: repos.repos, contributions, updatedAt: new Date() }));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
