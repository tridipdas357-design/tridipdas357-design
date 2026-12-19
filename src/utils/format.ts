export const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export const WEEKDAY_FULL = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
] as const;

export function formatIsoDateLong(iso: string): string {
  const dt = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatIsoDateShort(iso: string): string {
  const dt = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatRelativeDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const diffMs = Date.now() - dt.getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

export function stationTierLabel(level: 0 | 1 | 2 | 3 | 4): {
  title: string;
  color: string;
  lamp: string;
  desc: string;
} {
  switch (level) {
    case 4:
      return {
        title: 'Golden Junction',
        color: '#F0BE59',
        lamp: '#FFE39C',
        desc: '10+ contributions · Fully illuminated station',
      };
    case 3:
      return {
        title: 'Emerald Express Stop',
        color: '#3FB584',
        lamp: '#7BE8B8',
        desc: '6–9 contributions · Bright emerald signal',
      };
    case 2:
      return {
        title: 'Lit Station Platform',
        color: '#2B8E66',
        lamp: '#53CA97',
        desc: '3–5 contributions · Medium illumination',
      };
    case 1:
      return {
        title: 'Lantern Halt',
        color: '#1F5C44',
        lamp: '#3A9A71',
        desc: '1–2 contributions · Small green light',
      };
    default:
      return {
        title: 'Quiet Siding',
        color: '#2B332F',
        lamp: '#1E2421',
        desc: '0 contributions · Unlit station',
      };
  }
}

export function makeRepoStationCode(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9]+/g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 3) {
    return (parts[0][0] + parts[1][0] + parts[2][0]).toUpperCase();
  }
  if (parts.length === 2) {
    return (parts[0].slice(0, 2) + parts[1][0]).toUpperCase();
  }
  return (parts[0] || 'STN').slice(0, 3).toUpperCase();
}

export function safeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (['https:', 'http:', 'mailto:'].includes(parsed.protocol)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
