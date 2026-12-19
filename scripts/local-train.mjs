/**
 * Draws a suburban local that stops at empty contribution days.
 * No npm deps. Node 18+.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const USER = process.env.GH_USER || "tridipdas357-design";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "local.svg");

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const PAD = { l: 18, t: 58, r: 18, b: 42 };

const INK = {
  card: "#141516",
  edge: "#2a2c2e",
  empty: "#232526",
  emptyStroke: "#2e3032",
  boarded: "#4a3c16",
  boardedStroke: "#c49212",
  levels: ["#232526", "#3a3324", "#6a5519", "#b8860b", "#e8b423"],
  mute: "#7a7670",
  type: "#d4cfc6",
  amber: "#e0a21a",
  rail: "#3a3c3e",
  train: "#d2cec6",
  soot: "#1a1b1c",
};

function parseDay(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function isoUTC(d) {
  return d.toISOString().slice(0, 10);
}

async function loadDays() {
  const url = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`;
  const res = await fetch(url, { headers: { "cache-control": "no-cache" } });
  if (!res.ok) throw new Error(`contributions ${res.status}`);
  const json = await res.json();
  const today = isoUTC(new Date());
  return (json.contributions || []).filter((d) => d.date <= today);
}

function packWeeks(days) {
  if (!days.length) return [];
  const start = parseDay(days[0].date);
  const sunday = new Date(start);
  sunday.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const byDate = new Map(days.map((d) => [d.date, d]));
  const last = parseDay(days[days.length - 1].date);
  const firstWork = days.find((d) => d.count > 0);
  const firstWorkTime = firstWork
    ? parseDay(firstWork.date).getTime()
    : sunday.getTime();
  const weeks = [];
  for (let t = sunday.getTime(); t <= last.getTime(); t += 7 * 86400000) {
    const weekEnd = t + 6 * 86400000;
    if (weekEnd < firstWorkTime) continue;
    const col = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(t + i * 86400000);
      const key = isoUTC(d);
      if (d > last) {
        col.push(null);
        continue;
      }
      col.push(byDate.get(key) || { date: key, count: 0, level: 0 });
    }
    weeks.push(col);
  }
  return weeks;
}

function monthMarks(weeks) {
  const marks = [];
  let prev = "";
  weeks.forEach((col, i) => {
    const first = col.find(Boolean);
    if (!first) return;
    const month = parseDay(first.date).toLocaleString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
    if (month !== prev) {
      marks.push({ i, month });
      prev = month;
    }
  });
  return marks;
}

function cellXY(week, dow) {
  return {
    x: PAD.l + week * STEP,
    y: PAD.t + dow * STEP,
  };
}

function trainMarkup(path, dur) {
  // Boxy EMU, facing right. Origin sits on the cell the local is collecting.
  return `
  <g>
    <g transform="translate(-22,-8)">
      <rect x="2" y="3" width="38" height="11" rx="1.4" fill="${INK.train}"/>
      <rect x="2" y="3" width="38" height="2.2" fill="${INK.amber}"/>
      <rect x="36" y="5.2" width="8" height="8.8" rx="1.2" fill="${INK.train}"/>
      <rect x="40.5" y="7" width="2.4" height="2.4" rx="0.4" fill="${INK.soot}"/>
      <circle cx="43.2" cy="8.2" r="1.15" fill="${INK.amber}">
        <animate attributeName="opacity" values="1;0.45;1" dur="0.9s" repeatCount="indefinite"/>
      </circle>
      <rect x="5" y="7.4" width="5.5" height="3.4" fill="${INK.soot}"/>
      <rect x="12.5" y="7.4" width="5.5" height="3.4" fill="${INK.soot}"/>
      <rect x="20" y="7.4" width="5.5" height="3.4" fill="${INK.soot}"/>
      <rect x="27.5" y="7.4" width="5.5" height="3.4" fill="${INK.soot}"/>
      <rect x="38.2" y="7.4" width="4.2" height="3.4" fill="${INK.soot}"/>
      <circle cx="9" cy="14.4" r="1.35" fill="${INK.soot}"/>
      <circle cx="16.5" cy="14.4" r="1.35" fill="${INK.soot}"/>
      <circle cx="28.5" cy="14.4" r="1.35" fill="${INK.soot}"/>
      <circle cx="36" cy="14.4" r="1.35" fill="${INK.soot}"/>
    </g>
    <animateMotion dur="${dur}s" repeatCount="indefinite" path="${path}"/>
  </g>`;
}

function svgEscape(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function draw(weeks) {
  const w = PAD.l + weeks.length * STEP - GAP + PAD.r;
  const h = PAD.t + 7 * STEP - GAP + PAD.b;
  const empties = [];
  const worked = [];

  weeks.forEach((col, wi) => {
    col.forEach((day, dow) => {
      if (!day) return;
      const pos = cellXY(wi, dow);
      const item = { ...day, ...pos, wi, dow };
      if (day.count === 0) empties.push(item);
      else worked.push(item);
    });
  });

  const nEmpty = empties.length;
  const nWork = worked.length;
  const dur = Math.min(36, Math.max(16, nEmpty * 0.11));

  const path =
    empties.length > 0
      ? empties
          .map((c, i) => `${i === 0 ? "M" : "L"}${c.x + CELL / 2},${c.y + CELL / 2}`)
          .join(" ")
      : `M${PAD.l},${PAD.t + 6 * STEP + CELL / 2} L${PAD.l + (weeks.length - 1) * STEP},${PAD.t + 6 * STEP + CELL / 2}`;

  const months = monthMarks(weeks)
    .map(
      (m) =>
        `<text x="${PAD.l + m.i * STEP}" y="${PAD.t - 10}" fill="${INK.mute}" font-size="10">${svgEscape(m.month)}</text>`
    )
    .join("\n");

  const cells = weeks
    .map((col, wi) =>
      col
        .map((day, dow) => {
          if (!day) return "";
          const { x, y } = cellXY(wi, dow);
          const empty = day.count === 0;
          const fill = empty ? INK.empty : INK.levels[Math.min(4, day.level || 1)];
          const stroke = empty ? INK.emptyStroke : "none";
          if (!empty) {
            return `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${fill}"/>`;
          }
          const idx = empties.findIndex((e) => e.date === day.date);
          const k0 = Math.min(0.9, Math.max(0.001, idx / Math.max(1, nEmpty)));
          const k1 = Math.min(0.91, k0 + 0.008);
          return `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${INK.empty}" stroke="${stroke}" stroke-width="0.6">
  <animate attributeName="fill" values="${INK.empty};${INK.empty};${INK.boarded};${INK.boarded};${INK.empty}" keyTimes="0;${k0.toFixed(4)};${k1.toFixed(4)};0.93;1" dur="${dur}s" repeatCount="indefinite"/>
  <animate attributeName="stroke" values="${INK.emptyStroke};${INK.emptyStroke};${INK.boardedStroke};${INK.boardedStroke};${INK.emptyStroke}" keyTimes="0;${k0.toFixed(4)};${k1.toFixed(4)};0.93;1" dur="${dur}s" repeatCount="indefinite"/>
</rect>`;
        })
        .join("\n")
    )
    .join("\n");

  const caption = nEmpty
    ? `${nEmpty} empty day${nEmpty === 1 ? "" : "s"} on the platform · ${nWork} already boarded`
    : "no empty days. the local runs the line anyway.";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="A local train collecting empty GitHub contribution days">
  <title>The 07:14 local — empty days as passengers</title>
  <rect width="${w}" height="${h}" rx="10" fill="${INK.card}" stroke="${INK.edge}"/>
  <text x="${PAD.l}" y="22" fill="${INK.type}" font-size="12" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace">07:14 LOCAL</text>
  <text x="${w - PAD.r}" y="22" fill="${INK.amber}" font-size="12" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" text-anchor="end">EMPTY DAYS</text>
  <line x1="${PAD.l}" y1="30" x2="${w - PAD.r}" y2="30" stroke="${INK.edge}"/>
  <g font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif">
    ${months}
    ${cells}
  </g>
  <path id="track" fill="none" stroke="none" d="${path}"/>
  ${trainMarkup(path, dur)}
  <text x="${PAD.l}" y="${h - 16}" fill="${INK.mute}" font-size="11" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif">${svgEscape(caption)}</text>
</svg>
`;
}

const weeks = packWeeks(await loadDays());
if (!weeks.length) {
  console.error("no contribution days");
  process.exit(1);
}
mkdirSync(ROOT, { recursive: true });
writeFileSync(OUT, draw(weeks), "utf8");
console.log("wrote", OUT, "weeks", weeks.length);
