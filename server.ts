import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  renderBannerSvg,
  renderContributionTrackSvg,
  renderEngineSvg,
  renderFooterSvg,
  renderJourneySvg,
  renderTicketSvg,
  type SignalAspect,
} from './server/svgGenerators.ts';
import {
  DEFAULT_USERNAME,
  parseUsername,
  parseSignal,
  parseYear,
  sanitizeText,
  safeExternalUrl,
  loadProfile,
  loadRepos,
  loadContributions,
} from './server/github.ts';
import type { ReposData } from './server/github.ts';
import { PROFILE_CONFIG } from './src/config/profile.ts';
import { outlineText } from './server/outlineText.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


function sendSvg(res: express.Response, svg: string): void {
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Cache-Control',
    process.env.NODE_ENV === 'production' ? 'public, max-age=60' : 'no-store, no-cache, must-revalidate'
  );
  res.status(200).send(outlineText(svg));
}

function escapeMdCell(raw: string | null | undefined, maxLen = 64): string {
  const cleaned = String(raw ?? '—').replace(/[\r\n|]+/g, ' ').trim();
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1)}…` : cleaned || '—';
}

function buildReadmeMarkdown(opts: {
  username: string;
  driverName: string;
  trainNumber: string;
  destination: string;
  signal: SignalAspect;
  year: number;
  mode: 'static' | 'live';
  baseUrl: string;
  repos: ReposData['repos'];
}): string {
  const qs = `username=${encodeURIComponent(opts.username)}&year=${opts.year}&train=${encodeURIComponent(
    opts.trainNumber
  )}&dest=${encodeURIComponent(opts.destination)}&signal=${opts.signal}`;

  const img = (file: string, endpoint: string) =>
    opts.mode === 'static' ? `./assets/${file}` : `${opts.baseUrl}/api/readme/${endpoint}?${qs}`;

  const signalLabel =
    opts.signal === 'green'
      ? 'GREEN — Actively coding'
      : opts.signal === 'yellow'
      ? 'YELLOW — Learning something new'
      : 'RED — Taking a break';

  const topRepos = [...opts.repos]
    .sort((a, b) => b.stargazersCount - a.stargazersCount)
    .slice(0, 6);

  const repoTable =
    topRepos.length > 0
      ? [
          '| Station | Line | Language | Stars | Forks |',
          '| :--- | :--- | :--- | :---: | :---: |',
          ...topRepos.map(
            (r) =>
              `| [**${escapeMdCell(r.name, 36)}**](${r.htmlUrl})<br><sub>${escapeMdCell(
                r.description || 'Repository station on GitHub',
                56
              )}</sub> | \`${r.line}\` | ${escapeMdCell(r.language || 'Mixed', 16)} | ${r.stargazersCount} | ${r.forksCount} |`
          ),
        ].join('\n')
      : '| No public repositories found yet | — | — | 0 | 0 |';

  return `<div align="center">

<img src="${img('banner.svg', 'banner.svg')}" alt="The Contribution Express — Train No. ${opts.trainNumber} for ${opts.driverName}" width="100%" />

</div>

<br />

## 01 · Live Contribution Track (${opts.year})

<div align="center">
  <img src="${img('track.svg', 'track.svg')}" alt="365-Station GitHub Contribution Track for @${opts.username}" width="100%" />
</div>

> *Every commit is a mile. Every day is a station. Every contribution keeps the train moving.*

<br />

## 02 · The Coding Journey

<div align="center">
  <img src="${img('journey.svg', 'journey.svg')}" alt="Coding Journey Railway Route Map" width="100%" />
</div>

| Stop | Station | Focus |
| :--- | :--- | :--- |
| **01** | **The Beginning** (\`BEG\`) | Curiosity sparks the boiler — first steps into web & logic |
| **02** | **First Lines of Code** (\`FLC\`) | HTML, CSS, JavaScript fundamentals & first pushes |
| **03** | **DSA Express** (\`DSA\`) | Data structures, algorithms & consistent daily problem solving |
| **04** | **Full Stack Junction** (\`FSJ\`) | **Current Stop** — React, TypeScript, Node/Express & full apps |
| **05** | **Open Source Central** (\`OSL\`) | Clean pull requests, documentation & community collaboration |
| **06** | **Internship Terminal** (\`INT\`) | Production workflows, reviews & shipping software with a team |
| **07** | **Software Engineer** (\`SWE\`) | Final destination — scalable, human-centered systems |

<br />

## 03 · The Engine Room

<div align="center">
  <img src="${img('engine.svg', 'engine.svg')}" alt="Engine Room gauges and language fuel mix for @${opts.username}" width="100%" />
</div>

<br />

## 04 · Repository Stations

${repoTable}

<br />

## 05 · Railway Boarding Pass & Current Signal

**Current Dispatch:** \`${signalLabel}\`

<div align="center">
  <img src="${img('ticket.svg', 'ticket.svg')}" alt="Vintage Railway Boarding Pass for @${opts.username}" width="92%" />
</div>

<br />

<div align="center">

<a href="https://github.com/${encodeURIComponent(opts.username)}">GitHub</a> &nbsp;·&nbsp;
<a href="mailto:tridipdas357@gmail.com">Email</a> &nbsp;·&nbsp;
<a href="https://www.linkedin.com">LinkedIn</a>

<br /><br />

<img src="${img('footer.svg', 'footer.svg')}" alt="The Journey Never Ends" width="100%" />

</div>
`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  // Core JSON GitHub proxy endpoints
  app.get('/api/github/profile', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).json({ error: 'Invalid GitHub username format.' });
    try {
      const result = await loadProfile(username);
      if (!result.data) return res.status(result.status ?? 502).json({ error: result.error });
      return res.json(result.data);
    } catch {
      return res.status(502).json({ error: 'Network error while connecting to GitHub.' });
    }
  });

  app.get('/api/github/repos', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).json({ error: 'Invalid GitHub username format.' });
    try {
      const result = await loadRepos(username);
      if (!result.data) return res.status(result.status ?? 502).json({ error: result.error });
      return res.json(result.data);
    } catch {
      return res.status(502).json({ error: 'Network error while fetching GitHub repositories.' });
    }
  });

  app.get('/api/github/contributions', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).json({ error: 'Invalid GitHub username format.' });
    const year = parseYear(req.query.year);
    try {
      const result = await loadContributions(username, year);
      if (!result.data) return res.status(result.status ?? 502).json({ error: result.error });
      return res.json(result.data);
    } catch {
      return res.status(502).json({ error: 'Network error while retrieving contribution calendar.' });
    }
  });

  // Live SVG endpoints tailored for GitHub Profile README <img> embeds
  app.get('/api/readme/banner.svg', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).send('Invalid username');
    const year = parseYear(req.query.year);
    const signal = parseSignal(req.query.signal);
    const trainNumber = sanitizeText(req.query.train, '357', 8);
    const trainName = sanitizeText(req.query.trainName, 'The Contribution Express', 36);
    const destination = sanitizeText(req.query.dest, 'Software Engineer', 30);

    try {
      const [profileRes, contribRes] = await Promise.all([
        loadProfile(username),
        loadContributions(username, year),
      ]);
      if (!profileRes.data) return res.status(502).send('Unable to load profile');
      const svg = renderBannerSvg({
        profile: profileRes.data,
        totalContributions: contribRes.data?.stats.total ?? 0,
        year,
        trainNumber,
        trainName,
        destination,
        signal,
      });
      return sendSvg(res, svg);
    } catch {
      return res.status(502).send('Error generating banner');
    }
  });

  app.get('/api/readme/track.svg', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).send('Invalid username');
    const year = parseYear(req.query.year);

    try {
      const contribRes = await loadContributions(username, year);
      if (!contribRes.data) return res.status(502).send('Unable to load contributions');
      const svg = renderContributionTrackSvg({
        username,
        year: contribRes.data.year,
        days: contribRes.data.days,
        stats: contribRes.data.stats,
      });
      return sendSvg(res, svg);
    } catch {
      return res.status(502).send('Error generating contribution track');
    }
  });

  app.get('/api/readme/engine.svg', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).send('Invalid username');
    const year = parseYear(req.query.year);

    try {
      const [profileRes, reposRes, contribRes] = await Promise.all([
        loadProfile(username),
        loadRepos(username),
        loadContributions(username, year),
      ]);
      if (!profileRes.data || !contribRes.data) {
        return res.status(502).send('Unable to load GitHub stats');
      }
      const svg = renderEngineSvg({
        profile: profileRes.data,
        stats: contribRes.data.stats,
        totalStars: reposRes.data?.totalStars ?? 0,
        languages: reposRes.data?.languages ?? [],
        year: contribRes.data.year,
      });
      return sendSvg(res, svg);
    } catch {
      return res.status(502).send('Error generating engine room SVG');
    }
  });

  app.get('/api/readme/journey.svg', (_req, res) => {
    return sendSvg(res, renderJourneySvg());
  });

  app.get('/api/readme/ticket.svg', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).send('Invalid username');
    const year = parseYear(req.query.year);
    const trainNumber = sanitizeText(req.query.train, '357', 8);
    const trainName = sanitizeText(req.query.trainName, 'The Contribution Express', 36);
    const destination = sanitizeText(req.query.dest, 'Software Engineer', 30);
    const travelClass = sanitizeText(req.query.class, 'First Class Sleeper', 24);

    try {
      const [profileRes, reposRes, contribRes] = await Promise.all([
        loadProfile(username),
        loadRepos(username),
        loadContributions(username, year),
      ]);
      if (!profileRes.data) return res.status(502).send('Unable to load profile');
      const svg = renderTicketSvg({
        profile: profileRes.data,
        totalStars: reposRes.data?.totalStars ?? 0,
        contributions: contribRes.data?.stats.total ?? 0,
        longestStreak: contribRes.data?.stats.longestStreak ?? 0,
        year,
        trainNumber,
        trainName,
        destination,
        travelClass,
        originCode: PROFILE_CONFIG.originCode,
        destinationCode: PROFILE_CONFIG.destinationCode,
      });
      return sendSvg(res, svg);
    } catch {
      return res.status(502).send('Error generating ticket SVG');
    }
  });

  app.get('/api/readme/footer.svg', (req, res) => {
    const driver = sanitizeText(req.query.driver, 'Tridip Das', 30);
    const trainNumber = sanitizeText(req.query.train, '357', 8);
    return sendSvg(res, renderFooterSvg(driver, trainNumber));
  });

  app.get('/api/readme/markdown', async (req, res) => {
    const username = parseUsername(req.query.username);
    if (!username) return res.status(400).json({ error: 'Invalid GitHub username format.' });
    const year = parseYear(req.query.year);
    const signal = parseSignal(req.query.signal);
    const trainNumber = sanitizeText(req.query.train, '357', 8);
    const destination = sanitizeText(req.query.dest, 'Software Engineer', 30);
    const mode = req.query.mode === 'live' ? 'live' : 'static';

    const protocol = req.headers['x-forwarded-proto'] === 'https' ? 'https' : req.protocol;
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000');
    const baseUrl =
      safeExternalUrl(process.env.APP_URL) || `${protocol}://${host}`.replace(/\/$/, '');

    try {
      const [profileRes, reposRes] = await Promise.all([
        loadProfile(username),
        loadRepos(username),
      ]);
      const driverName =
        username.toLowerCase() === DEFAULT_USERNAME.toLowerCase()
          ? 'Tridip Das'
          : profileRes.data?.name || username;

      const markdown = buildReadmeMarkdown({
        username,
        driverName,
        trainNumber,
        destination,
        signal,
        year,
        mode,
        baseUrl: baseUrl.replace(/\/$/, ''),
        repos: reposRes.data?.repos ?? [],
      });
      return res.json({ markdown });
    } catch {
      return res.status(502).json({ error: 'Unable to build README markdown right now.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`The Contribution Express server running at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
