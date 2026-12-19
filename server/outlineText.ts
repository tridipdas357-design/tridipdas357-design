/**
 * Text → vector outlines.
 *
 * GitHub renders README SVGs through <img>, which blocks web fonts and external
 * resources, so a custom typeface silently falls back to the viewer's system font.
 * To get pixel-identical typography everywhere, every <text> node is converted to
 * a <path> using the real font files (Barlow Condensed / Barlow / IBM Plex Mono).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';

const require = createRequire(import.meta.url);

type Family = 'disp' | 'body' | 'mono';

const FONT_FILES: Record<Family, { pkg: string; prefix: string; weights: number[] }> = {
  disp: { pkg: '@fontsource/barlow-condensed', prefix: 'barlow-condensed', weights: [500, 600, 700] },
  body: { pkg: '@fontsource/barlow', prefix: 'barlow', weights: [400, 500, 600] },
  mono: { pkg: '@fontsource/ibm-plex-mono', prefix: 'ibm-plex-mono', weights: [400, 500, 600] },
};

const fontCache = new Map<string, opentype.Font>();

function nearestWeight(weights: number[], wanted: number): number {
  return weights.reduce((best, w) => (Math.abs(w - wanted) < Math.abs(best - wanted) ? w : best), weights[0]);
}

function loadFont(family: Family, weight: number): opentype.Font {
  const spec = FONT_FILES[family];
  const w = nearestWeight(spec.weights, weight);
  const key = `${family}-${w}`;
  const hit = fontCache.get(key);
  if (hit) return hit;
  const pkgDir = path.dirname(require.resolve(`${spec.pkg}/package.json`));
  const file = path.join(pkgDir, 'files', `${spec.prefix}-latin-${w}-normal.woff`);
  const buf = fs.readFileSync(file);
  const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  fontCache.set(key, font);
  return font;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&');
}

function parseAttrs(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of raw.matchAll(/([\w:-]+)="([^"]*)"/g)) out[m[1]] = m[2];
  return out;
}

interface Run {
  text: string;
  fill?: string;
}

function parseRuns(inner: string): Run[] {
  const runs: Run[] = [];
  const re = /<tspan([^>]*)>([\s\S]*?)<\/tspan>|([^<]+)/g;
  for (const m of inner.matchAll(re)) {
    if (m[3] !== undefined) runs.push({ text: decodeEntities(m[3]) });
    else runs.push({ text: decodeEntities(m[2]), fill: parseAttrs(m[1]).fill });
  }
  // SVG default whitespace handling: collapse runs of spaces, trim the ends.
  let prevSpace = true;
  for (const r of runs) {
    let t = r.text.replace(/\s+/g, ' ');
    if (prevSpace && t.startsWith(' ')) t = t.slice(1);
    prevSpace = t.endsWith(' ') || t === '';
    r.text = t;
  }
  if (runs.length) runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/ $/, '');
  return runs.filter((r) => r.text.length);
}

// Barlow Condensed / Barlow sit smaller on the em-square than the faces the layouts were drawn for.
const SIZE_SCALE: Record<Family, number> = { disp: 1.14, body: 1.05, mono: 1 };

const PASSTHROUGH = ['fill', 'opacity', 'fill-opacity', 'transform'];

/** Push `text-anchor` set on a wrapping <g> down onto the <text> nodes inside it. */
function inheritAnchors(svg: string): string {
  return svg.replace(/<g\b([^>]*?)\btext-anchor="(\w+)"([^>]*)>([\s\S]*?)<\/g>/g, (_m, pre, anchor, post, inner) => {
    const patched = inner.replace(/<text\b(?![^>]*\btext-anchor=)/g, `<text text-anchor="${anchor}"`);
    return `<g${pre}${post}>${patched}</g>`;
  });
}

export function outlineText(svgInput: string): string {
  const svg = inheritAnchors(svgInput);
  return svg.replace(/<text\b([^>]*)>([\s\S]*?)<\/text>/g, (_full, rawAttrs: string, inner: string) => {
    const a = parseAttrs(rawAttrs);
    const family = (['disp', 'body', 'mono'].includes(a.class) ? a.class : 'body') as Family;
    const size = parseFloat(a['font-size'] ?? '12') * SIZE_SCALE[family];
    const weight = parseInt(a['font-weight'] ?? '400', 10);
    const spacing = parseFloat(a['letter-spacing'] ?? '0');
    const font = loadFont(family, weight);
    const x = parseFloat(a.x ?? '0');
    const y = parseFloat(a.y ?? '0');
    const opts = { kerning: true, letterSpacing: spacing / size };

    const runs = parseRuns(inner);
    const widths = runs.map((r) => font.getAdvanceWidth(r.text, size, opts));
    const total = widths.reduce((s, w) => s + w, 0);
    let cursor = x;
    if (a['text-anchor'] === 'end') cursor = x - total;
    else if (a['text-anchor'] === 'middle') cursor = x - total / 2;

    const extra = PASSTHROUGH.filter((k) => k !== 'fill' && a[k]).map((k) => `${k}="${a[k]}"`).join(' ');
    const label = runs.map((r) => r.text).join('');
    const paths = runs.map((r, i) => {
      const d = font.getPath(r.text, cursor, y, size, opts).toPathData(1);
      cursor += widths[i];
      const fill = r.fill ?? a.fill ?? '#000';
      return `<path d="${d}" fill="${fill}"${extra ? ' ' + extra : ''}/>`;
    });
    return `<g aria-label="${label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')}">${paths.join('')}</g>`;
  });
}
