import { README_CONFIG } from './readmeConfig.ts';
import { JOURNEY_ROWS } from './journeyRows.ts';
import type { ProfileData, ReposData, ContributionsData } from './github.ts';

function cell(raw: string | null | undefined, max = 90): string {
  const t = String(raw ?? '').replace(/[\r\n|]+/g, ' ').trim();
  if (!t) return '—';
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

function badge(label: string, message: string, color: string, href: string): string {
  const enc = (s: string) => encodeURIComponent(s).replace(/-/g, '--').replace(/_/g, '__');
  const url = `https://img.shields.io/badge/${enc(label)}-${enc(message)}-${color}?style=flat-square&labelColor=0B1325`;
  return `<a href="${href}"><img src="${url}" alt="${label}: ${message}" /></a>`;
}

export function buildReadme(opts: {
  username: string;
  profile: ProfileData;
  repos: ReposData['repos'];
  contributions: ContributionsData;
  updatedAt: Date;
}): string {
  const c = README_CONFIG;
  const { username, contributions: contrib } = opts;
  const year = contrib.year;

  const showcased = opts.repos
    .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== username.toLowerCase())
    .sort((a, b) => +new Date(b.pushedAt) - +new Date(a.pushedAt))
    .slice(0, 6);

  const projectRows = showcased
    .map((r) => {
      const note = c.repoNotes[r.name.toLowerCase()] ?? r.description ?? `${r.language ?? 'Code'} project`;
      return `| [**${r.name}**](${r.htmlUrl}) | ${cell(note)} | ${r.language ?? '—'} | ${r.stargazersCount} |`;
    })
    .join('\n');

  const focusRows = c.focus.map(([k, v]) => `| **${k}** | ${v} |`).join('\n');
  const journeyRows = JOURNEY_ROWS.map(
    (s) => `| ${s.marker} | **${s.title}**${'note' in s ? ` · ${s.note}` : ''} | ${s.focus} |`
  ).join('\n');

  const contact = [
    badge('Email', c.links.email.replace('mailto:', ''), '38C6B0', c.links.email),
    c.links.linkedin ? badge('LinkedIn', 'Connect', '4DA8DA', c.links.linkedin) : '',
    badge('GitHub', `@${username}`, '5D77A3', c.links.github),
  ]
    .filter(Boolean)
    .join('\n  ');

  const date = opts.updatedAt.toISOString().slice(0, 10);

  return `<div align="center">

<img src="./assets/banner.svg" alt="The Contribution Express — Train No. 357, ${c.displayName}" width="100%" />

<br />

**${c.headline}**

${badge('Status', c.status, '38C6B0', `${c.links.github}`)}

</div>

<br />

## About

${c.intro}

| | |
| :-- | :-- |
${focusRows}

<br />

## Toolkit

<div align="center">
  <img src="./assets/stack.svg" alt="Toolkit: JavaScript, Java, Python, React, Tailwind CSS, Node.js, Express, Spring Boot, MySQL, Git" width="100%" />
</div>

<br />

## Projects

| Project | What it is | Language | ★ |
| :-- | :-- | :-- | :-: |
${projectRows}

<sub>Newest activity first. Every project lives on the <a href="https://github.com/${username}?tab=repositories">repositories tab</a>.</sub>

<br />

## 🐍 Contribution Snake

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/tridipdas357-design/tridipdas357-design/output/github-contribution-grid-snake-dark.svg" />
  <img alt="Snake eating the GitHub contribution graph" src="https://raw.githubusercontent.com/tridipdas357-design/tridipdas357-design/output/github-contribution-grid-snake.svg" />
</picture>

## Contribution Activity · ${year}

<div align="center">
  <img src="./assets/track.svg" alt="Contribution calendar for @${username} in ${year}: ${contrib.stats.total} contributions across ${contrib.stats.activeDays} active days" width="100%" />
</div>

<br />

<div align="center">
  <img src="./assets/engine.svg" alt="Contribution streaks, repository count and language mix for @${username}" width="100%" />
</div>

<br />

## Roadmap

<div align="center">
  <img src="./assets/journey.svg" alt="Learning roadmap from first lines of code to software engineer" width="100%" />
</div>

| Stop | Stage | Focus |
| :-: | :-- | :-- |
${journeyRows}

<br />

## Get in touch

<div align="center">
  ${contact}

<br /><br />

<img src="./assets/ticket.svg" alt="Boarding pass for ${c.displayName}" width="86%" />

<br /><br />

<img src="./assets/footer.svg" alt="The journey never ends" width="100%" />

<sub>Charts regenerate automatically every day with GitHub Actions · last run ${date}</sub>

</div>
`;
}
