# Development notes

This repository generates the profile README and its SVG cards.

```bash
npm install --legacy-peer-deps
cp .env.example .env            # optional: add GITHUB_TOKEN for the full contribution calendar
npm run build:readme            # regenerates README.md and assets/*.svg
npm run dev                     # interactive preview app at http://localhost:3000
```

## How it works

- `server/svgGenerators.ts` draws every card. `server/outlineText.ts` then converts all text to vector paths using
  Barlow Condensed, Barlow and IBM Plex Mono, because GitHub renders README images without web fonts.
- `server/readmeConfig.ts` holds the intro, focus list, repo notes and contact links. Edit this file to change wording.
- `server/readme.ts` assembles `README.md`.
- `.github/workflows/update-profile.yml` refreshes everything daily. If GitHub is unreachable, the last good
  `data/snapshot.json` is used.

## One-time setup

1. Repository must be named exactly like your GitHub username so the README shows on your profile.
2. Settings → Actions → General → Workflow permissions → **Read and write**.
3. Optional: add a read-only personal access token as the repository secret `PROFILE_TOKEN`.
4. Set `linkedin` in `server/readmeConfig.ts` to make the LinkedIn badge appear.
