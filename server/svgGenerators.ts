export type SignalAspect = 'green' | 'yellow' | 'red';

export interface SvgProfile {
  login: string;
  name: string;
  publicRepos: number;
  followers: number;
  following: number;
  pullRequestsCount: number | null;
}

export interface SvgLanguage {
  language: string;
  count: number;
  percentage: number;
  color: string;
}

export interface SvgContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  month: number;
  dayOfMonth: number;
  weekday: number;
}

export interface SvgContributionStats {
  total: number;
  activeDays: number;
  longestStreak: number;
  currentStreak: number;
  peakDay: { date: string; count: number } | null;
  averagePerActiveDay: number;
}

export function escapeXml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clampText(raw: string, maxLen: number): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(0, maxLen - 1))}…`;
}

function deriveCode(text: string, fallback = 'STN'): string {
  const letters = text.replace(/[^a-zA-Z]/g, '').toUpperCase();
  if (letters.length >= 3) return letters.slice(0, 3);
  return (letters + fallback).slice(0, 3);
}

function makeBars(seed: string, count = 32): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    hash ^= i * 31;
    hash = Math.imul(hash, 16777619);
    bars.push((Math.abs(hash) % 3) + 1);
  }
  return bars;
}

const SIGNAL_INFO: Record<SignalAspect, { label: string; status: string; color: string }> = {
  green: { label: 'TEAL CLEAR', status: 'ON THE TRACK · ACTIVELY CODING', color: '#38C6B0' },
  yellow: { label: 'COPPER CAUTION', status: 'LEARNING SOMETHING NEW', color: '#F4A261' },
  red: { label: 'CRIMSON HOLD', status: 'AT THE PLATFORM · TAKING A BREAK', color: '#E85D4A' },
};

// Shared SVG font stacks matching Barlow Condensed / Barlow / IBM Plex Mono (outlined to paths at render time)
const FONT_DISPLAY = "'Barlow Condensed', 'Arial Narrow', system-ui, -apple-system, sans-serif";
const FONT_BODY = "'Barlow', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function renderBannerSvg(opts: {
  profile: SvgProfile;
  totalContributions: number;
  year: number;
  trainNumber: string;
  trainName: string;
  destination: string;
  signal: SignalAspect;
}): string {
  const sig = SIGNAL_INFO[opts.signal] ?? SIGNAL_INFO.green;
  const driver = escapeXml(clampText(opts.profile.name || opts.profile.login, 28));
  const login = escapeXml(opts.profile.login);
  const trainNo = escapeXml(clampText(opts.trainNumber || '357', 8));
  const trainName = escapeXml(clampText(opts.trainName || 'The Contribution Express', 34));
  const dest = escapeXml(clampText(opts.destination || 'Software Engineer', 28));

  const sleepers = Array.from({ length: 42 })
    .map((_, i) => `<rect x="${i * 26}" y="220" width="12" height="7" rx="1" fill="#1D2B47"/>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="310" viewBox="0 0 1000 310" role="img" aria-label="${trainName} banner for ${driver}">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#091020"/>
      <stop offset="55%" stop-color="#101D38"/>
      <stop offset="100%" stop-color="#0B1325"/>
    </linearGradient>
    <linearGradient id="beam" x1="0" y1="0.5" x2="1" y2="0.5">
      <stop offset="0%" stop-color="#B8ECFF" stop-opacity="0.55"/>
      <stop offset="50%" stop-color="#4DA8DA" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#4DA8DA" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="locoBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#223D6E"/>
      <stop offset="55%" stop-color="#142547"/>
      <stop offset="100%" stop-color="#0B1429"/>
    </linearGradient>
    <radialGradient id="sigGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${sig.color}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="${sig.color}" stop-opacity="0"/>
    </radialGradient>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .disp { font-family: ${FONT_DISPLAY}; }
      .body { font-family: ${FONT_BODY}; }
      @keyframes steam {
        0% { transform: translate(0px, 0px) scale(0.5); opacity: 0; }
        20% { opacity: 0.48; }
        100% { transform: translate(-72px, -58px) scale(2); opacity: 0; }
      }
      @keyframes ties {
        from { transform: translateX(0px); }
        to { transform: translateX(-26px); }
      }
      @keyframes breathe {
        0%, 100% { opacity: 0.78; }
        50% { opacity: 1; }
      }
      .s1 { animation: steam 3.4s ease-out infinite; }
      .s2 { animation: steam 3.4s ease-out 1.1s infinite; }
      .s3 { animation: steam 3.4s ease-out 2.2s infinite; }
      .ties { animation: ties 0.85s linear infinite; }
      .sig { animation: breathe 3s ease-in-out infinite; }
    </style>
  </defs>

  <rect width="1000" height="310" rx="10" fill="url(#bgGrad)"/>
  <rect x="0.75" y="0.75" width="998.5" height="308.5" rx="9.5" fill="none" stroke="#4DA8DA" stroke-opacity="0.28" stroke-width="1.5"/>

  <!-- Crimson express top hairline stripe -->
  <rect x="0" y="0" width="1000" height="4" rx="2" fill="#E85D4A"/>

  <!-- Subtle night sky grid glow -->
  <circle cx="96" cy="48" r="1.4" fill="#B8ECFF" opacity="0.35"/>
  <circle cx="310" cy="30" r="1.1" fill="#F1F5FA" opacity="0.22"/>
  <circle cx="655" cy="40" r="1.4" fill="#B8ECFF" opacity="0.28"/>
  <circle cx="848" cy="26" r="1.2" fill="#F1F5FA" opacity="0.22"/>
  <circle cx="810" cy="100" r="78" fill="#4DA8DA" opacity="0.06"/>

  <!-- Header Typography -->
  <text x="42" y="50" class="mono" font-size="11.5" font-weight="600" fill="#E85D4A" letter-spacing="2.2">TRAIN NO. ${trainNo}  ·  PLATFORM 01  ·  @${login}</text>
  <text x="42" y="96" class="disp" font-size="44" font-weight="700" fill="#F1F5FA" letter-spacing="-0.4">${trainName}</text>
  <text x="42" y="122" class="body" font-size="13.5" fill="#93A4BE">Every commit is a mile. Every day is a station. Every contribution keeps the train moving.</text>

  <!-- Driver Manifest Box -->
  <g transform="translate(715, 32)">
    <rect width="245" height="92" rx="6" fill="#0C1426" stroke="#243354" stroke-width="1.2"/>
    <text x="16" y="25" class="mono" font-size="9.5" fill="#93A4BE">DRIVER</text>
    <text x="229" y="25" text-anchor="end" class="body" font-size="12.5" font-weight="600" fill="#F1F5FA">${driver}</text>
    <line x1="16" y1="36" x2="229" y2="36" stroke="#243354"/>
    <text x="16" y="54" class="mono" font-size="9.5" fill="#93A4BE">DESTINATION</text>
    <text x="229" y="54" text-anchor="end" class="body" font-size="12" font-weight="500" fill="#B8ECFF">${dest}</text>
    <line x1="16" y1="65" x2="229" y2="65" stroke="#243354"/>
    <circle cx="21" cy="79" r="4" fill="${sig.color}" class="sig"/>
    <text x="32" y="82.5" class="mono" font-size="9" font-weight="600" fill="${sig.color}">${sig.status}</text>
  </g>

  <!-- Track ballast & sleepers -->
  <rect x="0" y="216" width="1000" height="22" fill="#090E1A"/>
  <g class="ties">${sleepers}</g>
  <rect x="0" y="215" width="1000" height="3" fill="#7D96BA"/>
  <rect x="0" y="226" width="1000" height="2" fill="#32466A"/>

  <!-- Headlight Beam -->
  <polygon points="622,175 1000,122 1000,224 622,188" fill="url(#beam)" class="sig"/>

  <!-- Signal Gantry on Right -->
  <g transform="translate(886, 128)">
    <rect x="11" y="18" width="5" height="80" fill="#1D2B47"/>
    <rect x="3" y="16" width="21" height="50" rx="4" fill="#0B1325" stroke="#364C74"/>
    <circle cx="13.5" cy="28" r="4.5" fill="${opts.signal === 'red' ? '#E85D4A' : '#2C1A1C'}"/>
    <circle cx="13.5" cy="41" r="4.5" fill="${opts.signal === 'yellow' ? '#F4A261' : '#2D241C'}"/>
    <circle cx="13.5" cy="54" r="4.5" fill="${opts.signal === 'green' ? '#38C6B0' : '#12292A'}"/>
    <circle cx="13.5" cy="${opts.signal === 'red' ? 28 : opts.signal === 'yellow' ? 41 : 54}" r="18" fill="url(#sigGlow)" class="sig"/>
  </g>

  <!-- Steam puffs -->
  <g transform="translate(566, 148)">
    <circle cx="0" cy="0" r="10" fill="#DCE8F8" class="s1"/>
    <circle cx="3" cy="-2" r="12" fill="#B6CAE8" class="s2"/>
    <circle cx="-2" cy="1" r="9" fill="#EDF4FC" class="s3"/>
  </g>

  <!-- Passenger Coach -->
  <g transform="translate(150, 158)">
    <rect x="0" y="6" width="166" height="44" rx="2" fill="url(#locoBody)" stroke="#4DA8DA" stroke-width="1"/>
    <rect x="0" y="30" width="166" height="3" fill="#E85D4A"/>
    <rect x="12" y="13" width="18" height="13" rx="1" fill="#F4A261" opacity="0.88"/>
    <rect x="38" y="13" width="18" height="13" rx="1" fill="#F4A261" opacity="0.88"/>
    <rect x="64" y="13" width="18" height="13" rx="1" fill="#F4A261" opacity="0.88"/>
    <rect x="90" y="13" width="18" height="13" rx="1" fill="#F4A261" opacity="0.88"/>
    <rect x="116" y="13" width="18" height="13" rx="1" fill="#F4A261" opacity="0.88"/>
    <rect x="142" y="13" width="14" height="13" rx="1" fill="#F4A261" opacity="0.88"/>
    <text x="83" y="42.5" text-anchor="middle" class="mono" font-size="6.5" fill="#DCE8F8" letter-spacing="1.4">CONTRIBUTION EXPRESS</text>
    <circle cx="28" cy="53" r="8" fill="#0E1729" stroke="#93A4BE" stroke-width="1.8"/>
    <circle cx="52" cy="53" r="8" fill="#0E1729" stroke="#93A4BE" stroke-width="1.8"/>
    <circle cx="118" cy="53" r="8" fill="#0E1729" stroke="#93A4BE" stroke-width="1.8"/>
    <circle cx="142" cy="53" r="8" fill="#0E1729" stroke="#93A4BE" stroke-width="1.8"/>
  </g>

  <!-- Coal Tender -->
  <g transform="translate(324, 166)">
    <path d="M8 6 Q32 -4, 58 3 Q78 -2, 92 6 Z" fill="#0B1220"/>
    <rect x="0" y="6" width="98" height="36" rx="2" fill="url(#locoBody)" stroke="#4DA8DA" stroke-width="1"/>
    <rect x="0" y="25" width="98" height="3" fill="#E85D4A"/>
    <text x="49" y="20" text-anchor="middle" class="disp" font-size="11" font-weight="700" fill="#F1F5FA">${trainNo}</text>
    <circle cx="22" cy="45" r="8" fill="#0E1729" stroke="#93A4BE" stroke-width="1.8"/>
    <circle cx="49" cy="45" r="8" fill="#0E1729" stroke="#93A4BE" stroke-width="1.8"/>
    <circle cx="76" cy="45" r="8" fill="#0E1729" stroke="#93A4BE" stroke-width="1.8"/>
  </g>

  <!-- Couplers -->
  <line x1="316" y1="201" x2="324" y2="201" stroke="#E85D4A" stroke-width="2.5"/>
  <line x1="422" y1="201" x2="432" y2="201" stroke="#E85D4A" stroke-width="2.5"/>

  <!-- Steam Locomotive -->
  <g transform="translate(432, 134)">
    <path d="M-4 18 L58 18 L55 22 L-1 22 Z" fill="#1E2F4F" stroke="#4DA8DA" stroke-width="0.8"/>
    <rect x="0" y="22" width="54" height="52" rx="1.5" fill="url(#locoBody)" stroke="#4DA8DA" stroke-width="1"/>
    <rect x="8" y="30" width="16" height="16" rx="1" fill="#F4A261" opacity="0.92"/>
    <rect x="30" y="30" width="16" height="16" rx="1" fill="#F4A261" opacity="0.92"/>
    <rect x="11" y="53" width="32" height="11" rx="1" fill="#0B1426" stroke="#E85D4A" stroke-width="0.8"/>
    <text x="27" y="61" text-anchor="middle" class="mono" font-size="6.5" font-weight="700" fill="#F1F5FA">${trainNo}</text>

    <rect x="54" y="30" width="114" height="38" rx="3" fill="url(#locoBody)" stroke="#385A8F"/>
    <rect x="142" y="29" width="26" height="40" rx="2" fill="#0E182B" stroke="#4B6694"/>
    <rect x="76" y="30" width="3" height="38" fill="#E85D4A"/>
    <rect x="104" y="30" width="3" height="38" fill="#4DA8DA"/>
    <rect x="130" y="30" width="3" height="38" fill="#E85D4A"/>
    <path d="M84 30 Q94 17, 104 30 Z" fill="#4DA8DA"/>
    <path d="M148 29 L151 10 L161 10 L164 29 Z" fill="#182542" stroke="#4B6694"/>
    <rect x="146" y="7" width="20" height="4" rx="1" fill="#E85D4A"/>
    <rect x="168" y="40" width="8" height="13" rx="1" fill="#1B2A47" stroke="#4DA8DA"/>
    <ellipse cx="177" cy="46.5" rx="2.5" ry="4.5" fill="#DFF7FF"/>
    <polygon points="168,69 194,85 168,85" fill="#192845" stroke="#E85D4A" stroke-width="0.9"/>

    <circle cx="52" cy="75" r="13" fill="#0C1426" stroke="#93A4BE" stroke-width="2.2"/>
    <circle cx="84" cy="75" r="13" fill="#0C1426" stroke="#93A4BE" stroke-width="2.2"/>
    <circle cx="116" cy="75" r="13" fill="#0C1426" stroke="#93A4BE" stroke-width="2.2"/>
    <rect x="48" y="74" width="90" height="3.5" rx="1.5" fill="#E85D4A"/>
    <circle cx="154" cy="79" r="8" fill="#0C1426" stroke="#93A4BE" stroke-width="1.8"/>
    <circle cx="18" cy="78" r="9" fill="#0C1426" stroke="#93A4BE" stroke-width="1.8"/>
  </g>

  <!-- Departure Board Strip -->
  <rect x="0" y="238" width="1000" height="72" fill="#0B1222"/>
  <line x1="0" y1="238" x2="1000" y2="238" stroke="#243354"/>
  ${[
    { x: 42, label: `CONTRIBUTIONS · ${opts.year}`, val: opts.totalContributions.toLocaleString(), color: '#F4A261' },
    { x: 290, label: 'PUBLIC REPOSITORIES', val: opts.profile.publicRepos.toLocaleString(), color: '#38C6B0' },
    { x: 540, label: 'FOLLOWERS', val: opts.profile.followers.toLocaleString(), color: '#F1F5FA' },
    { x: 775, label: 'FOLLOWING', val: opts.profile.following.toLocaleString(), color: '#4DA8DA' },
  ]
    .map(
      (item, idx) => `
    ${idx > 0 ? `<line x1="${item.x - 24}" y1="252" x2="${item.x - 24}" y2="296" stroke="#243354"/>` : ''}
    <text x="${item.x}" y="264" class="mono" font-size="9.5" fill="#93A4BE" letter-spacing="1.2">${item.label}</text>
    <text x="${item.x}" y="294" class="mono" font-size="25" font-weight="600" fill="${item.color}">${item.val}</text>
  `
    )
    .join('')}
</svg>`;
}

export function renderContributionTrackSvg(opts: {
  username: string;
  year: number;
  days: SvgContributionDay[];
  stats: SvgContributionStats;
}): string {
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const levelColor = (lvl: number) =>
    lvl === 4 ? '#F4A261' : lvl === 3 ? '#38C6B0' : lvl === 2 ? '#2D7FA8' : lvl === 1 ? '#1E4B6B' : '#18243E';

  const weeks: Array<Array<SvgContributionDay | null>> = [];
  let current: Array<SvgContributionDay | null> = Array(7).fill(null);
  opts.days.forEach((d, idx) => {
    if (d.weekday === 0 && idx > 0) {
      weeks.push(current);
      current = Array(7).fill(null);
    }
    current[d.weekday] = d;
  });
  weeks.push(current);

  const numCols = Math.max(1, weeks.length);
  const numRows = 7;
  const cellSize = 13.5;
  const gap = 3.5;
  const step = cellSize + gap; // 17px
  // Center the 53-week grid cleanly inside 1000px width
  const gridWidth = numCols * step - gap;
  const startX = Math.round((1000 - gridWidth) / 2);
  const startY = 92;

  const monthLabels: string[] = [];
  let lastMonth = -1;
  weeks.forEach((w, wIdx) => {
    const first = w.find((d) => d !== null);
    if (first && first.month !== lastMonth) {
      monthLabels.push(
        `<text x="${(startX + wIdx * step).toFixed(1)}" y="${startY - 12}" class="mono" font-size="9.5" fill="#4DA8DA">${MONTHS[first.month]}</text>`
      );
      lastMonth = first.month;
    }
  });

  // Serpentine travel timing: 0% -> 86% traverses all 7 rows cleanly in 12s loop, 86% -> 94% holds cleared track, 94% -> 100% resets
  const TRAVEL_END = 86;
  const ROW_SPAN = TRAVEL_END / numRows;
  const BUCKETS = 56;
  const bucketPercent = (b: number) => (b / BUCKETS) * TRAVEL_END;

  const eatKeyframes: string[] = [];
  const eatClasses: string[] = [];
  const litKeyframes: string[] = [];
  const litClasses: string[] = [];
  const usedEatBuckets = new Set<number>();
  const usedLitBuckets = new Set<number>();

  // Subtle horizontal rail guides behind each row
  const rowRails = Array.from({ length: numRows })
    .map((_, r) => {
      const cy = startY + r * step + cellSize / 2;
      return `<line x1="${startX - 10}" y1="${cy.toFixed(1)}" x2="${(startX + gridWidth + 10).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#243354" stroke-width="1" stroke-dasharray="3 5" opacity="0.75"/>`;
    })
    .join('');

  // Serpentine curve connectors at alternating edges
  const turnConnectors = Array.from({ length: numRows - 1 })
    .map((_, r) => {
      const y1 = startY + r * step + cellSize / 2;
      const y2 = startY + (r + 1) * step + cellSize / 2;
      const isEven = r % 2 === 0;
      const xEdge = isEven ? startX + gridWidth + 10 : startX - 10;
      const xBulge = isEven ? xEdge + 12 : xEdge - 12;
      return `<path d="M ${xEdge.toFixed(1)} ${y1.toFixed(1)} C ${xBulge.toFixed(1)} ${y1.toFixed(1)}, ${xBulge.toFixed(1)} ${y2.toFixed(1)}, ${xEdge.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#38C6B0" stroke-width="1.3" stroke-dasharray="2.5 3.5" opacity="0.55"/>`;
    })
    .join('');

  const gridCells = weeks
    .map((w, wIdx) =>
      w
        .map((d, dIdx) => {
          if (!d) return '';
          const x = startX + wIdx * step;
          const y = startY + dIdx * step;
          const fill = levelColor(d.level);
          const stroke = d.level === 4 ? '#FFD4A8' : d.level === 3 ? '#8CEBE0' : d.level === 0 ? '#2B3F66' : 'none';

          const colProgress = dIdx % 2 === 0 ? wIdx / Math.max(1, numCols - 1) : (numCols - 1 - wIdx) / Math.max(1, numCols - 1);
          const pct = dIdx * ROW_SPAN + colProgress * ROW_SPAN;
          const bucket = Math.min(BUCKETS - 1, Math.max(0, Math.round((pct / TRAVEL_END) * (BUCKETS - 1))));

          if (d.level === 0) {
            usedEatBuckets.add(bucket);
            const cx = x + cellSize / 2;
            const cy = y + cellSize / 2;
            return `<g>
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.6" fill="#38C6B0" opacity="0.45"/>
              <rect class="e e${bucket}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="0.7"><title>${escapeXml(d.date)}: 0 contributions (empty station eaten by train)</title></rect>
            </g>`;
          }

          usedLitBuckets.add(bucket);
          return `<rect class="l l${bucket}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="2.5" fill="${fill}" ${stroke !== 'none' ? `stroke="${stroke}" stroke-width="0.6"` : ''}><title>${escapeXml(d.date)}: ${d.count} contribution${d.count === 1 ? '' : 's'}</title></rect>`;
        })
        .join('')
    )
    .join('');

  usedEatBuckets.forEach((b) => {
    const p = bucketPercent(b);
    const pPre = Math.max(0, p - 0.8).toFixed(2);
    const pBite = Math.min(90, p).toFixed(2);
    const pEat = Math.min(91, p + 1.1).toFixed(2);
    eatKeyframes.push(
      `@keyframes eb${b}{0%,${pPre}%{opacity:1;transform:scale(1);fill:#18243E}${pBite}%{opacity:1;transform:scale(1.12);fill:#E85D4A}${pEat}%,92%{opacity:0;transform:scale(0.08);fill:#E85D4A}97%,100%{opacity:1;transform:scale(1);fill:#18243E}}`
    );
    eatClasses.push(`.e${b}{animation-name:eb${b}}`);
  });

  usedLitBuckets.forEach((b) => {
    const p = bucketPercent(b);
    const pPre = Math.max(0, p - 0.9).toFixed(2);
    const pHit = Math.min(90, p + 0.6).toFixed(2);
    const pAfter = Math.min(92, p + 3.6).toFixed(2);
    litKeyframes.push(
      `@keyframes lb${b}{0%,${pPre}%{filter:brightness(1);transform:scale(1)}${pHit}%{filter:brightness(1.8);transform:scale(1.22)}${pAfter}%,100%{filter:brightness(1);transform:scale(1)}}`
    );
    litClasses.push(`.l${b}{animation-name:lb${b}}`);
  });

  const xLeft = startX + 2;
  const xRight = startX + gridWidth - 2;
  const locoStops: string[] = [];

  for (let r = 0; r < numRows; r++) {
    const cy = startY + r * step + cellSize / 2;
    const isEven = r % 2 === 0;
    const tStart = r * ROW_SPAN;
    const tEnd = (r + 1) * ROW_SPAN;
    const tDrop = Math.max(tStart + 0.05, tEnd - 0.75);

    const startPx = isEven ? xLeft : xRight;
    const endPx = isEven ? xRight : xLeft;
    const dir = isEven ? 1 : -1;

    locoStops.push(
      `${tStart.toFixed(2)}% { transform: translate(${startPx.toFixed(1)}px, ${cy.toFixed(1)}px) scaleX(${dir}); opacity: 1; }`
    );
    locoStops.push(
      `${tDrop.toFixed(2)}% { transform: translate(${endPx.toFixed(1)}px, ${cy.toFixed(1)}px) scaleX(${dir}); opacity: 1; }`
    );
    if (r < numRows - 1) {
      const nextY = startY + (r + 1) * step + cellSize / 2;
      locoStops.push(
        `${(tEnd - 0.02).toFixed(2)}% { transform: translate(${endPx.toFixed(1)}px, ${nextY.toFixed(1)}px) scaleX(${-dir}); opacity: 1; }`
      );
    }
  }
  const lastY = startY + (numRows - 1) * step + cellSize / 2;
  locoStops.push(
    `92% { transform: translate(${(xRight + 36).toFixed(1)}px, ${lastY.toFixed(1)}px) scaleX(1); opacity: 0; }`
  );
  locoStops.push(
    `99.9% { transform: translate(${(xLeft - 24).toFixed(1)}px, ${(startY + cellSize / 2).toFixed(1)}px) scaleX(1); opacity: 0; }`
  );
  locoStops.push(
    `100% { transform: translate(${xLeft.toFixed(1)}px, ${(startY + cellSize / 2).toFixed(1)}px) scaleX(1); opacity: 1; }`
  );

  // Glowing carved teal rail trail directly behind the locomotive
  const rowGlows = Array.from({ length: numRows })
    .map((_, r) => {
      const cy = startY + r * step + cellSize / 2;
      const isEven = r % 2 === 0;
      const x1 = isEven ? startX : startX + gridWidth;
      const x2 = isEven ? startX + gridWidth : startX;
      return `<line class="trail trail-${r}" x1="${x1.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#38C6B0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${gridWidth}" stroke-dashoffset="${gridWidth}" opacity="0.65"/>`;
    })
    .join('');

  const trailKeyframes = Array.from({ length: numRows })
    .map((_, r) => {
      const tStart = r * ROW_SPAN;
      const tEnd = (r + 1) * ROW_SPAN - 0.75;
      return `@keyframes tr${r}{0%,${tStart.toFixed(2)}%{stroke-dashoffset:${gridWidth};opacity:0}${Math.min(tStart + 0.3, tEnd).toFixed(2)}%{opacity:0.7}${tEnd.toFixed(2)}%,90%{stroke-dashoffset:0;opacity:0.45}96%,100%{stroke-dashoffset:${gridWidth};opacity:0}}.trail-${r}{animation:tr${r} 12s linear infinite}`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="264" viewBox="0 0 1000 264" role="img" aria-label="Animated train moving through GitHub contribution heatmap for ${escapeXml(opts.username)} in ${opts.year}, eating empty days">
  <defs>
    <linearGradient id="headBeamGrid" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.88"/>
      <stop offset="45%" stop-color="#4DA8DA" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#4DA8DA" stop-opacity="0"/>
    </linearGradient>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .disp { font-family: ${FONT_DISPLAY}; }
      .e { transform-box: fill-box; transform-origin: center; animation-duration: 12s; animation-timing-function: linear; animation-iteration-count: infinite; }
      .l { transform-box: fill-box; transform-origin: center; animation-duration: 12s; animation-timing-function: ease-out; animation-iteration-count: infinite; }
      ${eatKeyframes.join('')}
      ${eatClasses.join('')}
      ${litKeyframes.join('')}
      ${litClasses.join('')}
      ${trailKeyframes}
      @keyframes snakeLoco { ${locoStops.join(' ')} }
      .snake-loco {
        animation: snakeLoco 12s linear infinite;
        transform-origin: 0px 0px;
      }
      @keyframes puff {
        0% { transform: translate(-8px, -8px) scale(0.75); opacity: 0.72; }
        100% { transform: translate(-28px, -18px) scale(1.65); opacity: 0; }
      }
      .puff { animation: puff 0.75s ease-out infinite; }
    </style>
  </defs>

  <rect width="1000" height="264" rx="10" fill="#0C1426"/>
  <rect x="0.75" y="0.75" width="998.5" height="262.5" rx="9.5" fill="none" stroke="#243354" stroke-width="1.2"/>
  <rect x="0" y="0" width="1000" height="3" rx="1.5" fill="#E85D4A"/>

  <text x="36" y="34" class="mono" font-size="10" font-weight="600" fill="#E85D4A" letter-spacing="1.8">LIVE CONTRIBUTION TRACK  ·  ${opts.year}  ·  @${escapeXml(opts.username)}</text>
  <text x="36" y="57" class="disp" font-size="22" font-weight="700" fill="#F1F5FA" letter-spacing="-0.4">${opts.stats.total.toLocaleString()} Miles Traveled Across ${opts.stats.activeDays} Active Stations</text>

  <g text-anchor="end">
    <text x="964" y="34" class="mono" font-size="9.5" fill="#93A4BE">LONGEST STREAK · CURRENT · PEAK DAY</text>
    <text x="964" y="56" class="mono" font-size="15" font-weight="600" fill="#38C6B0">${opts.stats.longestStreak}d  <tspan fill="#637594">·</tspan>  <tspan fill="#F1F5FA">${opts.stats.currentStreak}d</tspan>  <tspan fill="#637594">·</tspan>  <tspan fill="#F4A261">${opts.stats.peakDay ? opts.stats.peakDay.count : 0} commits</tspan></text>
  </g>

  ${rowRails}
  ${turnConnectors}
  ${rowGlows}

  <text x="${startX - 18}" y="${startY + step * 1 + 10}" text-anchor="end" class="mono" font-size="9" fill="#637594">Mon</text>
  <text x="${startX - 18}" y="${startY + step * 3 + 10}" text-anchor="end" class="mono" font-size="9" fill="#637594">Wed</text>
  <text x="${startX - 18}" y="${startY + step * 5 + 10}" text-anchor="end" class="mono" font-size="9" fill="#637594">Fri</text>

  ${monthLabels.join('')}
  ${gridCells}

  <!-- High-Contrast Express Locomotive snaking inside the heatmap & eating empty days -->
  <g class="snake-loco">
    <g transform="scale(1.38)">
      <!-- Bright forward headlight cone -->
      <polygon points="10,-2.5 46,-14 46,14 10,2.5" fill="url(#headBeamGrid)"/>
      <!-- Rising steam puff -->
      <circle class="puff" cx="-7" cy="-6" r="3.4" fill="#EDF4FC"/>
      <!-- Glowing carriage coach -->
      <rect x="-27" y="-5.5" width="13" height="11" rx="1.8" fill="#182D57" stroke="#4DA8DA" stroke-width="1"/>
      <rect x="-25" y="-3" width="3.5" height="4" rx="0.6" fill="#F4A261"/>
      <rect x="-19.5" y="-3" width="3.5" height="4" rx="0.6" fill="#F4A261"/>
      <rect x="-27" y="2" width="13" height="1.8" fill="#E85D4A"/>
      <!-- Coupler -->
      <line x1="-14" y1="0" x2="-10.5" y2="0" stroke="#F4A261" stroke-width="1.8"/>
      <!-- Cab -->
      <rect x="-10.5" y="-7" width="9.5" height="14" rx="1.6" fill="#E85D4A" stroke="#F1F5FA" stroke-width="0.9"/>
      <rect x="-8.5" y="-4.5" width="5.5" height="5" rx="0.8" fill="#FFE6B8"/>
      <!-- Boiler nose -->
      <rect x="-1" y="-5.5" width="12" height="11" rx="2.2" fill="#101E38" stroke="#F1F5FA" stroke-width="1"/>
      <rect x="4" y="-5.5" width="2" height="11" fill="#F4A261"/>
      <!-- Smokestack & cowcatcher -->
      <rect x="5.5" y="-9.2" width="3.8" height="4.2" rx="0.7" fill="#E85D4A" stroke="#F1F5FA" stroke-width="0.5"/>
      <polygon points="11,-3.5 16.5,0 11,4.5" fill="#F4A261"/>
      <!-- Brilliant headlamp -->
      <circle cx="11.5" cy="0" r="2.6" fill="#FFFFFF"/>
      <!-- Undercarriage wheels -->
      <circle cx="-22" cy="6.2" r="2" fill="#F1F5FA"/>
      <circle cx="-17" cy="6.2" r="2" fill="#F1F5FA"/>
      <circle cx="-6" cy="6.8" r="2.4" fill="#F4A261"/>
      <circle cx="4.5" cy="6.8" r="2.4" fill="#38C6B0"/>
    </g>
  </g>

  <g transform="translate(${startX}, 238)">
    <circle cx="0" cy="-3" r="3.5" fill="#18243E" stroke="#2D436D" stroke-width="0.8"/><text x="9" y="0" class="mono" font-size="9.5" fill="#93A4BE">0 Empty (eaten by train)</text>
    <circle cx="162" cy="-3" r="3.5" fill="#1E4B6B"/><text x="171" y="0" class="mono" font-size="9.5" fill="#93A4BE">1–2 Steel</text>
    <circle cx="240" cy="-3" r="3.5" fill="#2D7FA8"/><text x="249" y="0" class="mono" font-size="9.5" fill="#93A4BE">3–5 Cobalt</text>
    <circle cx="322" cy="-3" r="3.5" fill="#38C6B0"/><text x="331" y="0" class="mono" font-size="9.5" fill="#38C6B0">6–9 Teal</text>
    <circle cx="398" cy="-3" r="3.5" fill="#F4A261"/><text x="407" y="0" class="mono" font-size="9.5" fill="#F4A261">10+ Copper Junction</text>
  </g>
  <text x="${(startX + gridWidth).toFixed(1)}" y="238" text-anchor="end" class="mono" font-size="9" fill="#637594">Avg ${opts.stats.averagePerActiveDay.toFixed(1)} commits / active day</text>
</svg>`;
}

export function renderEngineSvg(opts: {
  profile: SvgProfile;
  stats: SvgContributionStats;
  totalStars: number;
  languages: SvgLanguage[];
  year: number;
}): string {
  const gaugeSvg = (cx: number, label: string, val: number, max: number, color: string) => {
    const ratio = Math.min(1, val / Math.max(1, max));
    const dashTotal = 188;
    const dashOffset = (dashTotal - ratio * dashTotal).toFixed(1);
    const angle = (-118 + ratio * 236).toFixed(1);
    return `<g transform="translate(${cx}, 134)">
      <path d="M -52 16 A 54 54 0 1 1 52 16" fill="none" stroke="#1C2944" stroke-width="8" stroke-linecap="round"/>
      <path d="M -52 16 A 54 54 0 1 1 52 16" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${dashTotal}" stroke-dashoffset="${dashOffset}"/>
      <g transform="rotate(${angle})">
        <polygon points="-2,4 0,-42 2,4" fill="#F1F5FA"/>
      </g>
      <circle cx="0" cy="0" r="6" fill="#0F1729" stroke="#E85D4A" stroke-width="1.8"/>
      <text x="0" y="34" text-anchor="middle" class="mono" font-size="20" font-weight="600" fill="#F1F5FA">${val.toLocaleString()}</text>
      <text x="0" y="51" text-anchor="middle" class="mono" font-size="9.5" fill="#93A4BE">${escapeXml(label)}</text>
    </g>`;
  };

  const langBars = opts.languages
    .slice(0, 5)
    .map((l, i) => {
      const y = 92 + i * 26;
      const w = Math.max(8, Math.round((l.percentage / 100) * 265));
      return `<text x="646" y="${y}" class="mono" font-size="10.5" fill="#F1F5FA">${escapeXml(clampText(l.language, 14))}</text>
        <text x="958" y="${y}" text-anchor="end" class="mono" font-size="10" fill="#93A4BE">${l.percentage}% · ${l.count}</text>
        <rect x="646" y="${y + 5}" width="312" height="6" rx="3" fill="#17233D"/>
        <rect x="646" y="${y + 5}" width="${w}" height="6" rx="3" fill="${escapeXml(l.color)}"/>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="232" viewBox="0 0 1000 232" role="img" aria-label="Engine Room metrics for ${escapeXml(opts.profile.login)}">
  <defs>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .disp { font-family: ${FONT_DISPLAY}; }
    </style>
  </defs>
  <rect width="1000" height="232" rx="10" fill="#0F1729"/>
  <rect x="0.75" y="0.75" width="998.5" height="230.5" rx="9.5" fill="none" stroke="#243354" stroke-width="1.2"/>

  <text x="36" y="34" class="mono" font-size="10" font-weight="600" fill="#E85D4A" letter-spacing="1.8">THE ENGINE ROOM  ·  @${escapeXml(opts.profile.login)}</text>
  <text x="36" y="57" class="disp" font-size="22" font-weight="700" fill="#F1F5FA" letter-spacing="-0.4">Boiler Gauges &amp; Fuel Mix</text>
  <text x="614" y="56" text-anchor="end" class="mono" font-size="10.5" fill="#93A4BE">STARS: <tspan fill="#F4A261">${opts.totalStars.toLocaleString()}</tspan>  ·  PRS: <tspan fill="#F1F5FA">${opts.profile.pullRequestsCount ?? '—'}</tspan></text>

  ${gaugeSvg(106, `MILES (${opts.year})`, opts.stats.total, Math.max(300, opts.stats.total + 120), '#38C6B0')}
  ${gaugeSvg(254, 'PUBLIC REPOS', opts.profile.publicRepos, Math.max(20, opts.profile.publicRepos + 8), '#4DA8DA')}
  ${gaugeSvg(402, 'MAX STREAK (d)', opts.stats.longestStreak, Math.max(30, opts.stats.longestStreak + 12), '#F4A261')}
  ${gaugeSvg(550, 'CURRENT (d)', opts.stats.currentStreak, Math.max(14, opts.stats.longestStreak || 20), '#E85D4A')}

  <line x1="624" y1="74" x2="624" y2="206" stroke="#243354"/>
  <text x="646" y="72" class="mono" font-size="9.5" font-weight="600" fill="#4DA8DA" letter-spacing="1.2">LOCOMOTIVE FUEL MIX</text>
  ${langBars || '<text x="646" y="120" class="mono" font-size="11" fill="#93A4BE">No primary languages detected yet.</text>'}
</svg>`;
}

export function renderJourneySvg(): string {
  const stops = [
    { x: 76, y: 122, code: 'BEG', name: 'The Beginning', pos: 'top' },
    { x: 218, y: 80, code: 'FLC', name: 'First Code', pos: 'bottom' },
    { x: 360, y: 132, code: 'DSA', name: 'DSA Express', pos: 'top' },
    { x: 504, y: 78, code: 'FSJ', name: 'Full Stack Jct.', pos: 'bottom', current: true },
    { x: 648, y: 130, code: 'OSL', name: 'Open Source', pos: 'top' },
    { x: 790, y: 84, code: 'INT', name: 'Internship Term.', pos: 'bottom' },
    { x: 924, y: 112, code: 'SWE', name: 'Software Eng.', pos: 'top' },
  ];

  const path = stops.reduce((acc, s, i) => {
    if (i === 0) return `M ${s.x} ${s.y}`;
    const p = stops[i - 1];
    const cx = (p.x + s.x) / 2;
    return `${acc} C ${cx} ${p.y}, ${cx} ${s.y}, ${s.x} ${s.y}`;
  }, '');

  const donePath = stops.slice(0, 4).reduce((acc, s, i) => {
    if (i === 0) return `M ${s.x} ${s.y}`;
    const p = stops[i - 1];
    const cx = (p.x + s.x) / 2;
    return `${acc} C ${cx} ${p.y}, ${cx} ${s.y}, ${s.x} ${s.y}`;
  }, '');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="196" viewBox="0 0 1000 196" role="img" aria-label="Coding journey railway route map">
  <defs>
    <linearGradient id="routeLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#4DA8DA"/>
      <stop offset="55%" stop-color="#38C6B0"/>
      <stop offset="100%" stop-color="#E85D4A"/>
    </linearGradient>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .disp { font-family: ${FONT_DISPLAY}; }
    </style>
  </defs>
  <rect width="1000" height="196" rx="10" fill="#0B1325"/>
  <rect x="0.75" y="0.75" width="998.5" height="194.5" rx="9.5" fill="none" stroke="#243354" stroke-width="1.2"/>
  <text x="36" y="32" class="mono" font-size="10" font-weight="600" fill="#E85D4A" letter-spacing="1.8">RAILWAY ROUTE MAP  ·  CODING TIMELINE</text>

  <path d="${path}" fill="none" stroke="#1E2D4D" stroke-width="8" stroke-linecap="round"/>
  <path d="${path}" fill="none" stroke="#3E5888" stroke-width="1.2" stroke-dasharray="3 8"/>
  <path d="${donePath}" fill="none" stroke="url(#routeLineGrad)" stroke-width="4" stroke-linecap="round"/>

  ${stops
    .map((s, i) => {
      const ly = s.pos === 'top' ? s.y - 20 : s.y + 24;
      const cy = s.pos === 'top' ? s.y - 34 : s.y + 38;
      const reached = i <= 3;
      return `<g>
        ${s.current ? `<circle cx="${s.x}" cy="${s.y}" r="18" fill="#E85D4A" opacity="0.24"/>` : ''}
        <circle cx="${s.x}" cy="${s.y}" r="${s.current ? 9.5 : 7.5}" fill="#0B1325" stroke="${s.current ? '#E85D4A' : reached ? '#38C6B0' : '#405680'}" stroke-width="2.4"/>
        <circle cx="${s.x}" cy="${s.y}" r="3.2" fill="${s.current ? '#F4A261' : reached ? '#38C6B0' : '#405680'}"/>
        <text x="${s.x}" y="${ly}" text-anchor="middle" class="disp" font-size="12.5" font-weight="600" fill="${s.current ? '#F4A261' : reached ? '#F1F5FA' : '#7E91B0'}">${s.name}</text>
        <text x="${s.x}" y="${cy}" text-anchor="middle" class="mono" font-size="9" fill="#637594">${s.code}</text>
      </g>`;
    })
    .join('')}
</svg>`;
}

export function renderTicketSvg(opts: {
  profile: SvgProfile;
  totalStars: number;
  contributions: number;
  longestStreak: number;
  year: number;
  trainNumber: string;
  trainName: string;
  destination: string;
  travelClass: string;
  originCode?: string;
  destinationCode?: string;
}): string {
  const name = escapeXml(clampText(opts.profile.name || opts.profile.login, 26));
  const login = escapeXml(opts.profile.login);
  const trainNo = escapeXml(clampText(opts.trainNumber || '357', 8));
  const trainName = escapeXml(clampText(opts.trainName || 'The Contribution Express', 34));
  const dest = escapeXml(clampText(opts.destination || 'Software Engineer', 26));
  const travelClass = escapeXml(clampText(opts.travelClass || 'First Class Sleeper', 24));
  const originCode = escapeXml(opts.originCode || deriveCode(opts.profile.login, 'GHB'));
  const destCode = escapeXml(opts.destinationCode || deriveCode(opts.destination || 'SWE', 'SWE'));
  const issueDate = new Date()
    .toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();

  let hash = 0;
  const seed = `${opts.profile.login}-${trainNo}-${opts.year}`;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const serial = `EX-${String((hash % 900000) + 100000)}-${opts.year}`;

  const bars = makeBars(`${opts.profile.login}-${trainNo}-${dest}`, 32);
  let bx = 650;
  const barcode = bars
    .map((w, i) => {
      const bw = w * 2;
      const rect =
        i % 2 === 0 ? `<rect x="${bx}" y="226" width="${bw}" height="42" fill="#101E38"/>` : '';
      bx += bw + 2.4;
      return rect;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="320" viewBox="0 0 900 320" role="img" aria-label="Boarding pass ticket for @${login}">
  <defs>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .disp { font-family: ${FONT_DISPLAY}; }
      .body { font-family: ${FONT_BODY}; }
    </style>
  </defs>

  <rect width="900" height="320" rx="8" fill="#F5F3EE"/>
  <rect x="0" y="0" width="900" height="72" rx="8" fill="#101E38"/>
  <rect x="0" y="54" width="900" height="18" fill="#101E38"/>
  <rect x="0" y="72" width="900" height="4" fill="#E85D4A"/>
  <rect x="10" y="10" width="880" height="300" rx="4" fill="none" stroke="#243354" stroke-opacity="0.28" stroke-width="1.2"/>

  <!-- Perforated vertical stub divider & punch notches -->
  <line x1="616" y1="16" x2="616" y2="304" stroke="#465875" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="6 6"/>
  <circle cx="616" cy="0" r="14" fill="#090E1A"/>
  <circle cx="616" cy="320" r="14" fill="#090E1A"/>

  <!-- Header -->
  <text x="32" y="32" class="mono" font-size="10" font-weight="600" fill="#4DA8DA" letter-spacing="1.6">${trainName.toUpperCase()}  ·  BOARDING PASS</text>
  <text x="32" y="59" class="disp" font-size="25" font-weight="700" fill="#F1F5FA">Train No. ${trainNo}</text>
  <text x="646" y="32" class="mono" font-size="10" fill="#4DA8DA" letter-spacing="1.4">TRAVEL CLASS</text>
  <text x="646" y="57" class="disp" font-size="18.5" font-weight="600" fill="#F1F5FA">${travelClass}</text>

  <!-- Passenger -->
  <text x="32" y="104" class="mono" font-size="9.5" fill="#526480">PASSENGER</text>
  <text x="32" y="133" class="disp" font-size="28" font-weight="700" fill="#101E38" letter-spacing="-0.5">${name}</text>
  <text x="32" y="153" class="mono" font-size="12" fill="#465875">@${login}</text>

  <!-- Origin -> Destination -->
  <text x="32" y="190" class="mono" font-size="9.5" fill="#526480">ORIGIN</text>
  <text x="32" y="222" class="disp" font-size="34" font-weight="700" fill="#101E38">${originCode}</text>
  <line x1="128" y1="210" x2="226" y2="210" stroke="#E85D4A" stroke-width="2" stroke-dasharray="5 5"/>
  <polygon points="234,210 222,204 222,216" fill="#E85D4A"/>
  <text x="252" y="190" class="mono" font-size="9.5" fill="#526480">DESTINATION</text>
  <text x="252" y="222" class="disp" font-size="34" font-weight="700" fill="#101E38">${destCode}</text>
  <text x="352" y="218" class="body" font-size="13" font-weight="500" fill="#465875">${dest}</text>

  <line x1="32" y1="238" x2="588" y2="238" stroke="#465875" stroke-opacity="0.35" stroke-dasharray="5 5"/>

  ${[
    { x: 32, l: `MILES (${opts.year})`, v: opts.contributions.toLocaleString() },
    { x: 150, l: 'REPOS', v: opts.profile.publicRepos.toLocaleString() },
    { x: 248, l: 'STARS', v: opts.totalStars.toLocaleString() },
    { x: 348, l: 'FOLLOWERS', v: opts.profile.followers.toLocaleString() },
    { x: 472, l: 'MAX STREAK', v: `${opts.longestStreak}d` },
  ]
    .map(
      (s) => `<text x="${s.x}" y="260" class="mono" font-size="9.5" fill="#526480">${s.l}</text>
        <text x="${s.x}" y="286" class="mono" font-size="21" font-weight="600" fill="#101E38">${s.v}</text>`
    )
    .join('')}

  <!-- Right Stub Seal -->
  <g transform="translate(752, 148) rotate(-10)">
    <circle cx="0" cy="0" r="46" fill="none" stroke="#E85D4A" stroke-width="2.5" opacity="0.88"/>
    <circle cx="0" cy="0" r="39" fill="none" stroke="#E85D4A" stroke-width="1.2" opacity="0.72"/>
    <text x="0" y="-12" text-anchor="middle" class="mono" font-size="9" font-weight="700" fill="#D44A3A">VERIFIED</text>
    <text x="0" y="6" text-anchor="middle" class="disp" font-size="14" font-weight="700" fill="#D44A3A">NO. ${trainNo}</text>
    <text x="0" y="21" text-anchor="middle" class="mono" font-size="7.5" fill="#D44A3A">${issueDate}</text>
  </g>

  ${barcode}
  <text x="752" y="288" text-anchor="middle" class="mono" font-size="10" fill="#526480">${serial}</text>
</svg>`;
}

export function renderFooterSvg(driverName = 'Tridip Das', trainNumber = '357'): string {
  const driver = escapeXml(clampText(driverName, 30));
  const trainNo = escapeXml(clampText(trainNumber, 8));
  const sleepers = Array.from({ length: 44 })
    .map((_, i) => `<rect x="${i * 23}" y="94" width="9" height="6" fill="#1D2B47"/>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="128" viewBox="0 0 1000 128" role="img" aria-label="The Journey Never Ends footer">
  <defs>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .disp { font-family: ${FONT_DISPLAY}; }
      @keyframes exitTrain {
        0% { transform: translateX(-160px); opacity: 0; }
        12% { opacity: 1; }
        76% { opacity: 1; }
        92% { transform: translateX(730px); opacity: 0.25; }
        100% { transform: translateX(780px); opacity: 0; }
      }
      .tRun { animation: exitTrain 9s ease-in-out infinite; }
    </style>
  </defs>
  <rect width="1000" height="128" rx="10" fill="#0B1325"/>
  <rect x="0.75" y="0.75" width="998.5" height="126.5" rx="9.5" fill="none" stroke="#243354" stroke-width="1.2"/>
  <rect x="0" y="124" width="1000" height="4" rx="2" fill="#E85D4A"/>

  <text x="42" y="42" class="disp" font-size="24" font-weight="700" fill="#F1F5FA" letter-spacing="-0.4">“The Journey Never Ends.”</text>
  <text x="42" y="64" class="mono" font-size="11" fill="#4DA8DA">TRAIN NO. ${trainNo}  ·  ${driver.toUpperCase()}  ·  SOFTWARE ENGINEER IN PROGRESS</text>

  <rect x="0" y="92" width="1000" height="2.5" fill="#5D77A3"/>
  ${sleepers}

  <g class="tRun">
    <g transform="translate(80, 68)">
      <rect x="0" y="9" width="42" height="14" rx="1" fill="#182B52" stroke="#4DA8DA" stroke-width="0.8"/>
      <rect x="6" y="12" width="6" height="5" fill="#F4A261"/>
      <rect x="17" y="12" width="6" height="5" fill="#F4A261"/>
      <rect x="28" y="12" width="6" height="5" fill="#F4A261"/>
      <rect x="46" y="9" width="42" height="14" rx="1" fill="#182B52" stroke="#4DA8DA" stroke-width="0.8"/>
      <rect x="52" y="12" width="6" height="5" fill="#F4A261"/>
      <rect x="63" y="12" width="6" height="5" fill="#F4A261"/>
      <rect x="74" y="12" width="6" height="5" fill="#F4A261"/>
      <rect x="92" y="6" width="16" height="17" rx="1" fill="#1E3563" stroke="#E85D4A" stroke-width="0.8"/>
      <rect x="108" y="10" width="28" height="12" rx="1" fill="#142547" stroke="#4DA8DA" stroke-width="0.8"/>
      <rect x="128" y="3" width="4" height="7" fill="#E85D4A"/>
      <circle cx="137" cy="14" r="2" fill="#DFF7FF"/>
      <polygon points="138,13 170,4 170,22 138,15" fill="#4DA8DA" opacity="0.28"/>
    </g>
  </g>

  <g transform="translate(868, 22)">
    <rect x="0" y="0" width="132" height="90" fill="#0B1325"/>
    <path d="M0 78 L0 16 Q32 4, 68 16 L68 78 Z" fill="#16223D" stroke="#364C74"/>
    <path d="M12 78 L12 42 A22 22 0 0 1 56 42 L56 78 Z" fill="#050811" stroke="#4B6694" stroke-width="1.5"/>
    <circle cx="67" cy="40" r="3" fill="#38C6B0"/>
  </g>
</svg>`;
}

export interface StackGroup {
  title: string;
  accent: string;
  items: Array<{ label: string; learning?: boolean }>;
}

export const DEFAULT_STACK: StackGroup[] = [
  {
    title: 'LANGUAGES',
    accent: '#38C6B0',
    items: [
      { label: 'JavaScript' },
      { label: 'Java' },
      { label: 'Python' },
      { label: 'HTML' },
      { label: 'CSS' },
      { label: 'SQL', learning: true },
    ],
  },
  {
    title: 'FRONTEND',
    accent: '#4DA8DA',
    items: [{ label: 'React' }, { label: 'Tailwind CSS' }, { label: 'Vite' }, { label: 'TypeScript', learning: true }],
  },
  {
    title: 'BACKEND & DATA',
    accent: '#F4A261',
    items: [
      { label: 'Node.js', learning: true },
      { label: 'Express', learning: true },
      { label: 'Spring Boot', learning: true },
      { label: 'MySQL', learning: true },
      { label: 'Flask' },
    ],
  },
  {
    title: 'WORKFLOW',
    accent: '#E85D4A',
    items: [{ label: 'Git' }, { label: 'GitHub Actions' }, { label: 'REST APIs' }, { label: 'LeetCode' }],
  },
];

export function renderStackSvg(groups: StackGroup[] = DEFAULT_STACK): string {
  const left = 36;
  const panelW = 448;
  const panelH = 130;
  const gapX = 32;
  const gapY = 18;
  const panelTop = 90;
  const chipH = 26;
  const chipGap = 8;

  const panels = groups
    .map((g, index) => {
      const row = Math.floor(index / 2);
      const col = index % 2;
      const x = left + col * (panelW + gapX);
      const y = panelTop + row * (panelH + gapY);
      let cx = 18;
      let cy = 54;
      const chips = g.items
        .map((it) => {
          const w = Math.round(it.label.length * 6.2 + 40);
          if (cx + w > panelW - 18) {
            cx = 18;
            cy += chipH + chipGap;
          }
          const px = x + cx;
          const py = y + cy;
          cx += w + chipGap;
          const indicator = it.learning
            ? `<circle cx="${px + 12}" cy="${py + chipH / 2}" r="3" fill="#0B1325" stroke="#F4A261" stroke-width="1.4"/>`
            : `<circle cx="${px + 12}" cy="${py + chipH / 2}" r="3" fill="${g.accent}"/>`;
          return `<rect x="${px}" y="${py}" width="${w}" height="${chipH}" rx="13" fill="#101A30" stroke="#2C3D60"/>
    ${indicator}
    <text x="${px + 23}" y="${py + 17}" class="mono" font-size="9.8" font-weight="500" fill="#DCE8F8">${escapeXml(it.label)}</text>`;
        })
        .join('\n    ');
      return `<g>
    <rect x="${x}" y="${y}" width="${panelW}" height="${panelH}" rx="10" fill="#0E1729" stroke="#243354"/>
    <rect x="${x}" y="${y}" width="4" height="${panelH}" rx="2" fill="${g.accent}"/>
    <text x="${x + 18}" y="${y + 25}" class="mono" font-size="10" font-weight="700" fill="${g.accent}" letter-spacing="1.5">${escapeXml(g.title)}</text>
    <rect x="${x + 18}" y="${y + 35}" width="${panelW - 36}" height="1" fill="#243354"/>
    ${chips}
  </g>`;
    })
    .join('\n  ');

  const height = 394;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${height}" viewBox="0 0 1000 ${height}" role="img" aria-label="Toolkit: languages, frontend, backend and workflow tools">
  <defs>
    <style>
      .mono { font-family: ${FONT_MONO}; }
      .disp { font-family: ${FONT_DISPLAY}; }
      .body { font-family: ${FONT_BODY}; }
    </style>
  </defs>
  <rect width="1000" height="${height}" rx="10" fill="#0B1325"/>
  <rect x="0.75" y="0.75" width="998.5" height="${height - 1.5}" rx="9.5" fill="none" stroke="#243354" stroke-width="1.2"/>
  <rect x="0" y="0" width="1000" height="3" rx="1.5" fill="#E85D4A"/>

  <g transform="translate(36 29)">
    <rect width="28" height="28" rx="6" fill="#E85D4A"/>
    <path d="M8 19V10h12v9M11 10V7h6v3M7 19h14" fill="none" stroke="#0B1325" stroke-width="1.8" stroke-linejoin="round"/>
  </g>
  <text x="78" y="40" class="mono" font-size="10" font-weight="700" fill="#E85D4A" letter-spacing="1.8">LOCOMOTIVE TOOLKIT</text>
  <text x="78" y="67" class="disp" font-size="25" font-weight="700" fill="#F1F5FA">What powers the engine</text>
  <text x="964" y="40" class="mono" font-size="9" fill="#93A4BE" text-anchor="end">SYSTEMS  /  STACK</text>
  ${panels}

  <g transform="translate(36, ${height - 19})">
    <circle cx="4" cy="-3" r="3.2" fill="#93A4BE"/>
    <text x="14" y="0" class="mono" font-size="9.5" fill="#93A4BE">IN REGULAR USE</text>
    <circle cx="140" cy="-3" r="3.2" fill="none" stroke="#F4A261" stroke-width="1.4"/>
    <text x="150" y="0" class="mono" font-size="9.5" fill="#93A4BE">CURRENTLY LEARNING</text>
  </g>
</svg>`;
}
