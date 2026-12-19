import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import type { ContributionDay, ContributionsPayload } from '../types/github';
import { PROFILE_CONFIG } from '../config/profile';
import {
  MONTH_SHORT,
  formatIsoDateLong,
  formatIsoDateShort,
  stationTierLabel,
} from '../utils/format';
import { railwaySound } from '../utils/railwaySound';

interface ContributionTrackProps {
  years: number[];
  selectedYear: number;
  onSelectYear: (year: number) => void;
  data: ContributionsPayload | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const STATION_SPACING = 34; // px per day station along panoramic mainline

export function ContributionTrack({
  years,
  selectedYear,
  onSelectYear,
  data,
  loading,
  error,
  onRetry,
}: ContributionTrackProps) {
  const [viewMode, setViewMode] = useState<'mainline' | 'yard'>('mainline');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [ticketIndex, setTicketIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [burstKey, setBurstKey] = useState<number>(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const days = data?.days ?? [];
  const stats = data?.stats ?? null;

  // Position locomotive on latest active station (or peak day) whenever new year data loads
  useEffect(() => {
    setPlaying(false);
    setTicketIndex(null);
    if (days.length === 0) {
      setActiveIndex(0);
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    let initialIdx = days.findIndex((d) => d.date === todayIso);
    if (initialIdx < 0) {
      // Fall back to last non-zero day in the year
      for (let i = days.length - 1; i >= 0; i--) {
        if (days[i].count > 0) {
          initialIdx = i;
          break;
        }
      }
    }
    if (initialIdx < 0) initialIdx = 0;
    setActiveIndex(initialIdx);

    // Gently scroll track viewport so active station is visible
    requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const targetX = initialIdx * STATION_SPACING - container.clientWidth * 0.55;
      container.scrollTo({ left: Math.max(0, targetX), behavior: 'smooth' });
    });
  }, [data, selectedYear]);

  // Auto-travel animation loop
  useEffect(() => {
    if (!playing || days.length === 0) return;

    const currentDay = days[activeIndex];
    const delay = currentDay && currentDay.level >= 4 ? 460 : currentDay && currentDay.level === 3 ? 280 : 120;

    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => {
        const next = prev + 1 >= days.length ? 0 : prev + 1;
        const nextDay = days[next];
        if (nextDay && nextDay.level >= 3) {
          setBurstKey((k) => k + 1);
          if (nextDay.level === 4) railwaySound.playGoldenBell();
        }
        return next;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [playing, activeIndex, days]);

  // Keep locomotive centered while auto-traveling in mainline view
  useEffect(() => {
    if (!playing || viewMode !== 'mainline') return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const x = activeIndex * STATION_SPACING + 56;
    if (x < container.scrollLeft + 120 || x > container.scrollLeft + container.clientWidth - 160) {
      container.scrollTo({ left: Math.max(0, x - container.clientWidth * 0.45), behavior: 'smooth' });
    }
  }, [activeIndex, playing, viewMode]);

  // Keyboard navigation for open vintage ticket modal
  useEffect(() => {
    if (ticketIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTicketIndex(null);
      } else if (e.key === 'ArrowRight') {
        setTicketIndex((idx) => {
          if (idx === null) return null;
          const next = Math.min(days.length - 1, idx + 1);
          setActiveIndex(next);
          railwaySound.playTicketPunch();
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        setTicketIndex((idx) => {
          if (idx === null) return null;
          const prev = Math.max(0, idx - 1);
          setActiveIndex(prev);
          railwaySound.playTicketPunch();
          return prev;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ticketIndex, days.length]);

  const monthMarkers = useMemo(() => {
    const markers: Array<{ month: number; index: number; label: string }> = [];
    let lastMonth = -1;
    days.forEach((d, idx) => {
      if (d.month !== lastMonth) {
        markers.push({ month: d.month, index: idx, label: MONTH_SHORT[d.month] });
        lastMonth = d.month;
      }
    });
    return markers;
  }, [days]);

  // Group into 52–53 week columns for Marshalling Yard overview
  const yardWeeks = useMemo(() => {
    if (days.length === 0) return [];
    const weeks: Array<Array<{ day: ContributionDay; index: number } | null>> = [];
    let currentWeek: Array<{ day: ContributionDay; index: number } | null> = Array(7).fill(null);
    days.forEach((day, index) => {
      if (day.weekday === 0 && index > 0) {
        weeks.push(currentWeek);
        currentWeek = Array(7).fill(null);
      }
      currentWeek[day.weekday] = { day, index };
    });
    weeks.push(currentWeek);
    return weeks;
  }, [days]);

  const jumpToMonth = (index: number) => {
    setPlaying(false);
    setActiveIndex(index);
    setViewMode('mainline');
    requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      container.scrollTo({ left: Math.max(0, index * STATION_SPACING - 80), behavior: 'smooth' });
    });
  };

  const jumpToPeak = () => {
    if (!stats?.peakDay) return;
    const idx = days.findIndex((d) => d.date === stats.peakDay?.date);
    if (idx >= 0) {
      setPlaying(false);
      setActiveIndex(idx);
      setBurstKey((k) => k + 1);
      railwaySound.playGoldenBell();
      setTicketIndex(idx);
      if (viewMode === 'mainline') {
        requestAnimationFrame(() => {
          const container = scrollContainerRef.current;
          if (!container) return;
          container.scrollTo({
            left: Math.max(0, idx * STATION_SPACING - container.clientWidth * 0.5),
            behavior: 'smooth',
          });
        });
      }
    }
  };

  const handleStationClick = (index: number) => {
    setPlaying(false);
    setActiveIndex(index);
    const d = days[index];
    if (d && d.level >= 3) {
      setBurstKey((k) => k + 1);
      railwaySound.playGoldenBell();
    } else {
      railwaySound.playTicketPunch();
    }
    setTicketIndex(index);
  };

  const togglePlay = () => {
    if (days.length === 0) return;
    if (!playing) {
      railwaySound.playWhistle();
      if (activeIndex >= days.length - 1) setActiveIndex(0);
    }
    setPlaying((p) => !p);
  };

  const activeDay = days[activeIndex] ?? null;
  const ticketDay = ticketIndex !== null ? days[ticketIndex] ?? null : null;
  const inspectedDay = hoveredDay ?? activeDay;
  const trackTotalWidth = Math.max(1100, days.length * STATION_SPACING + 120);

  return (
    <section
      id="track"
      className="relative py-20 sm:py-28 bg-[#0B0D0C] border-b border-[#F2EAD9]/10 overflow-hidden"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#F2EAD9]/12">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.14em] text-[#D9A441]">
              01. Live Contribution Network
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#F2EAD9]"
              style={{ textWrap: 'balance' }}
            >
              The Contribution Track
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#ABA393] leading-relaxed">
              Every day of {selectedYear} is a railway station along the mainline. Consecutive commits keep the rails illuminated; click any stop to inspect its boarding stub.
            </p>
          </div>

          {/* Year Selector & Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex items-center gap-1 p-1 bg-[#141A17] border border-[#F2EAD9]/12 rounded"
              role="tablist"
              aria-label="Select contribution year"
            >
              {years.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  role="tab"
                  aria-selected={yr === selectedYear}
                  onClick={() => onSelectYear(yr)}
                  className={`px-3 py-1.5 font-mono text-xs tabular-nums rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                    yr === selectedYear
                      ? 'bg-[#D9A441] text-[#0B0D0C] font-semibold'
                      : 'text-[#ABA393] hover:text-[#F2EAD9]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#141A17] border border-[#F2EAD9]/12 rounded">
              <button
                type="button"
                onClick={() => setViewMode('mainline')}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'mainline'
                    ? 'bg-[#1E4335] text-[#F2EAD9]'
                    : 'text-[#ABA393] hover:text-[#F2EAD9]'
                }`}
              >
                Mainline
              </button>
              <button
                type="button"
                onClick={() => setViewMode('yard')}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'yard'
                    ? 'bg-[#1E4335] text-[#F2EAD9]'
                    : 'text-[#ABA393] hover:text-[#F2EAD9]'
                }`}
              >
                Year Overview
              </button>
            </div>
          </div>
        </div>

        {/* Live Telemetry Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-5 py-6 border-b border-[#F2EAD9]/10">
          <div>
            <p className="text-xs font-mono text-[#ABA393]">Total Miles</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#F0BE59] tabular-nums">
              {stats ? stats.total.toLocaleString() : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs font-mono text-[#ABA393]">Lit Stations</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#F2EAD9] tabular-nums">
              {stats ? `${stats.activeDays} / ${days.length}` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs font-mono text-[#ABA393]">Longest Streak</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#3FB584] tabular-nums">
              {stats ? `${stats.longestStreak}d` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs font-mono text-[#ABA393]">Current Streak</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#F2EAD9] tabular-nums">
              {stats ? `${stats.currentStreak}d` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs font-mono text-[#ABA393]">Peak Station</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#F0BE59] tabular-nums">
              {stats?.peakDay ? `${stats.peakDay.count}` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs font-mono text-[#ABA393]">Avg / Active Day</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-semibold text-[#F2EAD9] tabular-nums">
              {stats ? stats.averagePerActiveDay.toFixed(1) : '—'}
            </p>
          </div>
        </div>

        {/* Interactive Toolbar & Live Enamel Readout */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlay}
              disabled={loading || days.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0D0C] bg-[#D9A441] hover:bg-[#F0BE59] disabled:opacity-50 rounded transition-colors whitespace-nowrap shrink-0"
            >
              {playing ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause Journey
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Run Train
                </>
              )}
            </button>
            <button
              type="button"
              onClick={jumpToPeak}
              disabled={loading || !stats?.peakDay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F2EAD9] bg-[#161D1A] hover:bg-[#1E4335] border border-[#F2EAD9]/15 disabled:opacity-40 rounded transition-colors whitespace-nowrap shrink-0"
            >
              <Zap className="w-3.5 h-3.5 text-[#F0BE59]" aria-hidden="true" />
              Peak Day{stats?.peakDay ? ` (${formatIsoDateShort(stats.peakDay.date)})` : ''}
            </button>
          </div>

          {/* Enamel Station Plaque readout */}
          <div className="min-h-[36px] flex items-center gap-3 text-xs font-mono text-[#CFC8BA] tabular-nums">
            {inspectedDay ? (
              <>
                <span className="text-[#F2EAD9] font-medium">
                  {formatIsoDateLong(inspectedDay.date)}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className="font-semibold"
                  style={{ color: stationTierLabel(inspectedDay.level).color }}
                >
                  {inspectedDay.count}{' '}
                  {inspectedDay.count === 1 ? 'contribution' : 'contributions'}
                </span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline text-[#ABA393]">
                  {stationTierLabel(inspectedDay.level).title}
                </span>
              </>
            ) : (
              <span className="text-[#ABA393]">Hover or select any station along the track</span>
            )}
          </div>
        </div>

        {/* Main Track Canvas */}
        <div className="relative border border-[#F2EAD9]/14 bg-[#0D1210] rounded-sm overflow-hidden">
          {loading ? (
            <div className="h-[260px] flex flex-col items-center justify-center gap-3 text-[#ABA393]">
              <div className="w-56 h-[2px] bg-[#1E2A24] overflow-hidden relative">
                <div className="absolute inset-y-0 left-0 w-24 bg-[#D9A441] animate-pulse" />
              </div>
              <p className="font-mono text-xs tracking-wider">
                Retrieving {selectedYear} timetable from GitHub…
              </p>
            </div>
          ) : error ? (
            <div className="h-[260px] flex flex-col items-center justify-center gap-4 px-6 text-center">
              <AlertTriangle className="w-7 h-7 text-[#C93B3B]" aria-hidden="true" />
              <p className="text-sm text-[#F2EAD9] max-w-md">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F2EAD9] bg-[#161D1A] hover:bg-[#1E4335] border border-[#F2EAD9]/20 rounded transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry Connection
              </button>
            </div>
          ) : viewMode === 'mainline' ? (
            <>
              {/* Month Jump Rail */}
              <div className="flex items-center gap-1 px-4 py-2.5 border-b border-[#F2EAD9]/10 bg-[#101613] overflow-x-auto track-scroll">
                {monthMarkers.map((m) => (
                  <button
                    key={m.month}
                    type="button"
                    onClick={() => jumpToMonth(m.index)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                      activeDay?.month === m.month
                        ? 'bg-[#1E4335] text-[#F0BE59]'
                        : 'text-[#ABA393] hover:text-[#F2EAD9]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Horizontally scrollable continuous 365-station railway */}
              <div
                ref={scrollContainerRef}
                className="overflow-x-auto track-scroll pb-4 pt-2"
              >
                <div
                  className="relative"
                  style={{ width: trackTotalWidth, height: 248 }}
                >
                  {/* Soft ambient track glow */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(21,48,38,0.22) 100%)',
                    }}
                  />

                  <svg
                    width={trackTotalWidth}
                    height={248}
                    viewBox={`0 0 ${trackTotalWidth} 248`}
                    className="block"
                  >
                    <defs>
                      <linearGradient id="trackLocoBeam" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor="#FFE59D" stopOpacity="0.6" />
                        <stop offset="100%" stopColor="#F0BE59" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Base steel rails */}
                    <rect x="20" y="172" width={trackTotalWidth - 40} height="3" fill="#323F38" />
                    <rect x="20" y="182" width={trackTotalWidth - 40} height="2.5" fill="#25302A" />

                    {/* Wooden sleepers */}
                    {Array.from({ length: Math.floor(trackTotalWidth / 16) }).map((_, i) => (
                      <rect
                        key={i}
                        x={20 + i * 16}
                        y="175"
                        width="6"
                        height="11"
                        rx="0.5"
                        fill="#2A221A"
                      />
                    ))}

                    {/* Month mileposts */}
                    {monthMarkers.map((m) => {
                      const mx = 60 + m.index * STATION_SPACING;
                      return (
                        <g key={m.month} transform={`translate(${mx}, 0)`}>
                          <line
                            x1="0"
                            y1="26"
                            x2="0"
                            y2="170"
                            stroke="#F2EAD9"
                            strokeOpacity="0.08"
                            strokeDasharray="3 4"
                          />
                          <rect x="-18" y="12" width="36" height="16" rx="2" fill="#15201B" stroke="#D9A441" strokeOpacity="0.45" strokeWidth="0.8" />
                          <text
                            x="0"
                            y="23"
                            textAnchor="middle"
                            fill="#D9A441"
                            fontFamily="IBM Plex Mono, monospace"
                            fontSize="9.5"
                            fontWeight="600"
                          >
                            {m.label.toUpperCase()}
                          </text>
                        </g>
                      );
                    })}

                    {/* Illuminated continuous rail segments connecting active stations */}
                    {days.map((d, i) => {
                      if (i === 0) return null;
                      const prev = days[i - 1];
                      if (prev.count <= 0 || d.count <= 0) return null;
                      const x1 = 60 + (i - 1) * STATION_SPACING;
                      const x2 = 60 + i * STATION_SPACING;
                      const maxLevel = Math.max(prev.level, d.level);
                      const strokeColor =
                        maxLevel >= 4 ? '#F0BE59' : maxLevel === 3 ? '#3FB584' : '#2B8E66';
                      return (
                        <line
                          key={`seg-${d.date}`}
                          x1={x1}
                          y1="173.5"
                          x2={x2}
                          y2="173.5"
                          stroke={strokeColor}
                          strokeWidth={maxLevel >= 4 ? 3.5 : 2.5}
                          strokeOpacity={maxLevel >= 3 ? 0.95 : 0.7}
                        />
                      );
                    })}

                    {/* 365 Individual Day Stations */}
                    {days.map((d, i) => {
                      const cx = 60 + i * STATION_SPACING;
                      const isSelected = i === activeIndex;
                      const isHovered = hoveredDay?.date === d.date;
                      const tier = stationTierLabel(d.level);
                      const mastHeight =
                        d.level === 4 ? 62 : d.level === 3 ? 46 : d.level === 2 ? 32 : d.level === 1 ? 22 : 12;
                      const lampTop = 170 - mastHeight;

                      return (
                        <g
                          key={d.date}
                          transform={`translate(${cx}, 0)`}
                          onMouseEnter={() => setHoveredDay(d)}
                          onMouseLeave={() => setHoveredDay(null)}
                          onClick={() => handleStationClick(i)}
                          className="cursor-pointer"
                          data-station-node="true"
                          role="button"
                          tabIndex={0}
                          aria-label={`${formatIsoDateLong(d.date)}: ${d.count} contributions`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleStationClick(i);
                            }
                          }}
                        >
                          {/* Generous invisible hit area */}
                          <rect x="-15" y="75" width="30" height="125" fill="transparent" />

                          {/* Illuminated glow halo behind active stations */}
                          {d.level >= 2 && (
                            <circle
                              cx="0"
                              cy={lampTop}
                              r={d.level === 4 ? 22 : d.level === 3 ? 16 : 10}
                              fill={tier.color}
                              opacity={d.level === 4 ? 0.24 : d.level === 3 ? 0.2 : 0.14}
                            />
                          )}

                          {/* Golden station canopy arch for 10+ days */}
                          {d.level === 4 && (
                            <g>
                              <path
                                d="M-11 170 L-11 114 L0 104 L11 114 L11 170"
                                fill="none"
                                stroke="#D9A441"
                                strokeWidth="1.2"
                                opacity="0.6"
                              />
                              <polygon points="-13,115 0,103 13,115" fill="#1D2A22" stroke="#F0BE59" strokeWidth="1" />
                            </g>
                          )}

                          {/* Station Signal Mast */}
                          <line
                            x1="0"
                            y1="170"
                            x2="0"
                            y2={lampTop}
                            stroke={d.level === 0 ? '#27302C' : isSelected || isHovered ? '#F2EAD9' : tier.color}
                            strokeWidth={d.level >= 3 ? 2 : 1.4}
                            strokeOpacity={d.level === 0 ? 0.7 : 0.9}
                          />

                          {/* Station Platform Base */}
                          <rect
                            x="-9"
                            y="164"
                            width="18"
                            height="6"
                            rx="1"
                            fill={d.level === 0 ? '#181E1B' : d.level === 4 ? '#D9A441' : '#1E3C30'}
                            stroke={isSelected || isHovered ? '#F2EAD9' : tier.color}
                            strokeWidth={isSelected || isHovered ? 1.2 : 0.7}
                          />

                          {/* Signal Lamp */}
                          <circle
                            cx="0"
                            cy={lampTop}
                            r={d.level === 4 ? 5.5 : d.level === 3 ? 4.4 : d.level === 2 ? 3.5 : d.level === 1 ? 2.8 : 2.1}
                            fill={d.level === 0 ? '#222A26' : tier.lamp}
                            stroke={isSelected || isHovered ? '#FFFFFF' : 'none'}
                            strokeWidth={isSelected || isHovered ? 1.5 : 0}
                          />

                          {/* Date number on active/selected/week-start ticks */}
                          {(isSelected || isHovered || d.dayOfMonth === 1 || d.dayOfMonth === 15) && (
                            <text
                              x="0"
                              y="206"
                              textAnchor="middle"
                              fill={isSelected || isHovered ? '#F0BE59' : '#7E7A70'}
                              fontFamily="IBM Plex Mono, monospace"
                              fontSize="9.5"
                            >
                              {d.dayOfMonth}
                            </text>
                          )}

                          {/* Exact count badge above high-contribution or selected station */}
                          {(isSelected || isHovered || d.level === 4) && d.count > 0 && (
                            <text
                              x="0"
                              y={lampTop - 12}
                              textAnchor="middle"
                              fill={d.level === 4 ? '#F0BE59' : '#F2EAD9'}
                              fontFamily="IBM Plex Mono, monospace"
                              fontSize="10"
                              fontWeight="600"
                            >
                              {d.count}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Traveling Miniature Steam Locomotive */}
                    {activeDay && (
                      <g
                        transform={`translate(${60 + activeIndex * STATION_SPACING}, 148)`}
                        style={{
                          transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        {/* Celebration burst when arriving at 6+ / 10+ contribution station */}
                        {burstKey > 0 && activeDay.level >= 3 && (
                          <circle
                            key={burstKey}
                            cx="0"
                            cy="-2"
                            r="18"
                            fill="none"
                            stroke={activeDay.level === 4 ? '#F0BE59' : '#3FB584'}
                            strokeWidth="2.5"
                            className="anim-gold-flare"
                          />
                        )}
                        {/* Headlight cone */}
                        <polygon points="18,4 78,-14 78,24 18,12" fill="url(#trackLocoBeam)" />
                        {/* Cab & boiler */}
                        <rect x="-26" y="-4" width="16" height="22" rx="1.5" fill="#18382B" stroke="#F0BE59" strokeWidth="1.1" />
                        <rect x="-22" y="0" width="8" height="7" rx="1" fill="#FFE6A3" />
                        <rect x="-10" y="1" width="26" height="15" rx="1.5" fill="#142B22" stroke="#D9A441" strokeWidth="1" />
                        <rect x="6" y="-8" width="5" height="9" fill="#1F2924" stroke="#D9A441" strokeWidth="0.8" />
                        <polygon points="16,12 24,20 16,20" fill="#2A342F" />
                        <circle cx="17" cy="5" r="2.2" fill="#FFF3CC" />
                        {/* Wheels */}
                        <circle cx="-18" cy="21" r="4" fill="#141916" stroke="#D9A441" strokeWidth="1.2" />
                        <circle cx="-4" cy="21" r="4.5" fill="#141916" stroke="#D9A441" strokeWidth="1.2" />
                        <circle cx="9" cy="21" r="4.5" fill="#141916" stroke="#D9A441" strokeWidth="1.2" />
                      </g>
                    )}

                    {/* Right rail label */}
                    <text
                      x={trackTotalWidth - 28}
                      y="234"
                      textAnchor="end"
                      fill="#7D786E"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="10"
                    >
                      Source: GitHub ({data?.source === 'github-graphql' ? 'GraphQL API' : 'Public Calendar'}) · {days.length} stations
                    </text>
                  </svg>
                </div>
              </div>
            </>
          ) : (
            /* Marshalling Yard Full-Year Grid View */
            <div className="p-5 sm:p-7 overflow-x-auto track-scroll">
              <div className="min-w-[780px]">
                <div className="flex items-end gap-1.5 mb-2 pl-8">
                  {yardWeeks.map((week, wIdx) => {
                    const first = week.find((slot) => slot !== null)?.day;
                    const prevFirst = wIdx > 0 ? yardWeeks[wIdx - 1].find((slot) => slot !== null)?.day : null;
                    const showMonth = first && (!prevFirst || first.month !== prevFirst.month);
                    return (
                      <div key={wIdx} className="w-[14px] shrink-0 text-[10px] font-mono text-[#D9A441]">
                        {showMonth ? MONTH_SHORT[first.month] : ''}
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-1.5">
                  {/* Weekday rail labels */}
                  <div className="flex flex-col gap-1.5 pr-2 text-[10px] font-mono text-[#7E7A70] justify-between py-0.5 shrink-0">
                    <span>Sun</span>
                    <span>Tue</span>
                    <span>Thu</span>
                    <span>Sat</span>
                  </div>
                  {yardWeeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1.5 shrink-0">
                      {week.map((slot, dIdx) => {
                        if (!slot) {
                          return <div key={dIdx} className="w-[14px] h-[14px]" />;
                        }
                        const { day, index } = slot;
                        const tier = stationTierLabel(day.level);
                        const isSelected = index === activeIndex;
                        return (
                          <button
                            key={day.date}
                            type="button"
                            data-station-node="true"
                            onMouseEnter={() => setHoveredDay(day)}
                            onMouseLeave={() => setHoveredDay(null)}
                            onClick={() => handleStationClick(index)}
                            title={`${formatIsoDateLong(day.date)} — ${day.count} contributions`}
                            aria-label={`${formatIsoDateLong(day.date)}: ${day.count} contributions`}
                            className={`w-[14px] h-[14px] rounded-[2px] transition-transform duration-150 hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F2EAD9] ${
                              isSelected ? 'ring-1 ring-[#F2EAD9] scale-110' : ''
                            }`}
                            style={{
                              backgroundColor: day.level === 0 ? '#18201C' : tier.color,
                              boxShadow:
                                day.level === 4
                                  ? '0 0 8px rgba(240,190,89,0.55)'
                                  : day.level === 3
                                  ? '0 0 6px rgba(63,181,132,0.4)'
                                  : 'none',
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Station Signal Legend */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#ABA393]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {([0, 1, 2, 3, 4] as const).map((lvl) => {
              const tier = stationTierLabel(lvl);
              return (
                <div key={lvl} className="inline-flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{
                      backgroundColor: lvl === 0 ? '#27302C' : tier.lamp,
                      boxShadow: lvl >= 3 ? `0 0 8px ${tier.color}` : 'none',
                    }}
                    aria-hidden="true"
                  />
                  <span>
                    {lvl === 0
                      ? '0'
                      : lvl === 1
                      ? '1–2'
                      : lvl === 2
                      ? '3–5'
                      : lvl === 3
                      ? '6–9'
                      : '10+'}{' '}
                    <span className="text-[#7D786E]">· {tier.title}</span>
                  </span>
                </div>
              );
            })}
          </div>
          <p className="font-mono text-[11px] text-[#7D786E]">
            Click any station for its vintage day ticket
          </p>
        </div>
      </div>

      {/* Vintage Railway Day Ticket Modal */}
      <AnimatePresence>
        {ticketDay && ticketIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTicketIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Daily contribution railway ticket"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96, rotate: -0.6 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg ticket-surface rounded-sm shadow-2xl overflow-hidden border border-[#8D6E33]/50"
            >
              {/* Dark engraved forest-green header */}
              <div className="bg-[#153026] text-[#F2EAD9] px-6 py-4 flex items-center justify-between gap-4 border-b-2 border-[#D9A441]">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#F0BE59]">
                    {PROFILE_CONFIG.trainName.toUpperCase()} · NO. {PROFILE_CONFIG.trainNumber}
                  </p>
                  <h3 className="font-display text-xl font-semibold mt-0.5">
                    Daily Station Stub
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketIndex(null)}
                  aria-label="Close ticket"
                  className="p-1.5 text-[#F2EAD9]/75 hover:text-[#F2EAD9] hover:bg-white/10 rounded transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Ticket Body */}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] text-[#5B564A]">Station Date</p>
                    <p className="font-display text-2xl font-semibold text-[#153026] mt-0.5">
                      {formatIsoDateLong(ticketDay.date)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-[11px] text-[#5B564A]">Day Stop</p>
                    <p className="font-mono text-lg font-semibold text-[#153026] tabular-nums">
                      #{String(ticketIndex + 1).padStart(3, '0')}
                    </p>
                  </div>
                </div>

                {/* Perforated divider */}
                <div className="my-5 border-t border-dashed border-[#8D6E33]/60" />

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="font-mono text-[11px] text-[#5B564A]">Contributions Logged</p>
                    <p className="font-mono text-4xl font-semibold text-[#153026] tabular-nums mt-1">
                      {ticketDay.count}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-[#5B564A]">Station Classification</p>
                    <p
                      className="font-display text-lg font-semibold mt-1"
                      style={{
                        color: ticketDay.level === 4 ? '#8A6213' : ticketDay.level === 0 ? '#555249' : '#153026',
                      }}
                    >
                      {stationTierLabel(ticketDay.level).title}
                    </p>
                    <p className="text-xs text-[#545045] mt-0.5">
                      {stationTierLabel(ticketDay.level).desc}
                    </p>
                  </div>
                </div>

                <div className="my-5 border-t border-dashed border-[#8D6E33]/60" />

                {/* Ticket Footer Controls */}
                <div className="flex items-center justify-between gap-4">
                  <div className="font-mono text-[10px] text-[#5B564A] tabular-nums">
                    SER: {ticketDay.date.replace(/-/g, '')}-{PROFILE_CONFIG.trainNumber}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={ticketIndex <= 0}
                      onClick={() => {
                        const prev = Math.max(0, ticketIndex - 1);
                        setTicketIndex(prev);
                        setActiveIndex(prev);
                        railwaySound.playTicketPunch();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#153026] border border-[#153026]/30 hover:bg-[#153026] hover:text-[#F2EAD9] disabled:opacity-35 rounded-sm transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={ticketIndex >= days.length - 1}
                      onClick={() => {
                        const next = Math.min(days.length - 1, ticketIndex + 1);
                        setTicketIndex(next);
                        setActiveIndex(next);
                        railwaySound.playTicketPunch();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#153026] border border-[#153026]/30 hover:bg-[#153026] hover:text-[#F2EAD9] disabled:opacity-35 rounded-sm transition-colors"
                    >
                      Next
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
