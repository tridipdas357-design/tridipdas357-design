import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import type { ContributionStats, GitHubProfile, LanguageStat } from '../types/github';
import { ASSETS } from '../config/profile';

interface EngineRoomProps {
  profile: GitHubProfile | null;
  stats: ContributionStats | null;
  totalStars: number;
  languages: LanguageStat[];
  selectedYear: number;
}

function AnimatedCounter({ value, suffix = '' }: { value: number | null; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || value === null) return;
    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value === null ? '—' : `${display.toLocaleString()}${suffix}`}
    </span>
  );
}

function BrassGauge({
  label,
  value,
  max,
  unit,
  color = '#F0BE59',
}: {
  label: string;
  value: number | null;
  max: number;
  unit: string;
  color?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const ratio = value === null ? 0 : Math.min(1, value / Math.max(1, max));
  // Arc sweeps from -125 deg to +125 deg
  const angle = inView ? -125 + ratio * 250 : -125;

  return (
    <div
      ref={ref}
      className="border border-[#F2EAD9]/12 bg-[#111614] p-5 rounded-sm flex flex-col items-center text-center"
    >
      <svg viewBox="0 0 180 128" className="w-40 h-auto block" aria-hidden="true">
        <defs>
          <linearGradient id={`gaugeArc-${label.replace(/\s+/g, '')}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2B8E66" />
            <stop offset="65%" stopColor={color} />
            <stop offset="100%" stopColor="#F0BE59" />
          </linearGradient>
        </defs>
        {/* Dial outer brass ring */}
        <path
          d="M 28 106 A 64 64 0 1 1 152 106"
          fill="none"
          stroke="#232E29"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 28 106 A 64 64 0 1 1 152 106"
          fill="none"
          stroke={`url(#gaugeArc-${label.replace(/\s+/g, '')})`}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="280"
          strokeDashoffset={inView ? 280 - ratio * 280 : 280}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        {/* Dial tick marks */}
        {[-125, -75, -25, 25, 75, 125].map((deg) => (
          <line
            key={deg}
            x1="90"
            y1="26"
            x2="90"
            y2="34"
            stroke="#ABA393"
            strokeWidth="1.5"
            transform={`rotate(${deg} 90 90)`}
            opacity="0.6"
          />
        ))}
        {/* Needle */}
        <g
          style={{
            transformOrigin: '90px 90px',
            transform: `rotate(${angle}deg)`,
            transition: 'transform 1.05s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <polygon points="87.5,92 90,34 92.5,92" fill="#EFE4CA" />
        </g>
        <circle cx="90" cy="90" r="8" fill="#1C2420" stroke="#D9A441" strokeWidth="2" />
      </svg>

      <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F2EAD9] -mt-3">
        <AnimatedCounter value={value} />
      </p>
      <p className="mt-1 text-xs font-medium text-[#F0BE59]">{label}</p>
      <p className="text-[11px] font-mono text-[#7E7A70] mt-0.5">{unit}</p>
    </div>
  );
}

export function EngineRoom({
  profile,
  stats,
  totalStars,
  languages,
  selectedYear,
}: EngineRoomProps) {
  const gaugeMaxContrib = Math.max(250, stats ? Math.ceil(stats.total / 100) * 100 + 100 : 500);
  const gaugeMaxStreak = Math.max(30, stats ? Math.ceil(stats.longestStreak / 15) * 15 + 15 : 60);

  return (
    <section
      id="engine"
      className="relative py-20 sm:py-28 bg-[#0E1311] border-b border-[#F2EAD9]/10 overflow-hidden"
    >
      {/* Subtle atmospheric brass cab backdrop at top */}
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="relative rounded-sm overflow-hidden border border-[#F2EAD9]/12 mb-10">
          <img
            src={ASSETS.engineRoomBrass}
            alt="Brass locomotive pressure gauges inside a vintage cab at night"
            referrerPolicy="no-referrer"
            className="w-full h-52 sm:h-64 object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(11,13,12,0.92) 0%, rgba(11,13,12,0.72) 55%, rgba(11,13,12,0.45) 100%)',
            }}
          />
          <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-end">
            <p className="font-mono text-xs tracking-[0.14em] text-[#D9A441]">
              04. Instrument Panel
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#F2EAD9]"
              style={{ textWrap: 'balance' }}
            >
              The Engine Room
            </h2>
            <p className="mt-2 max-w-xl text-sm sm:text-base text-[#CFC8BA]">
              Real boiler readings pulled directly from GitHub activity, repository stars, streaks, and primary languages.
            </p>
          </div>
        </div>

        {/* Mechanical Dial Gauges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <BrassGauge
            label={`Contributions (${selectedYear})`}
            value={stats?.total ?? null}
            max={gaugeMaxContrib}
            unit="Annual steam output"
            color="#3FB584"
          />
          <BrassGauge
            label="Public Repositories"
            value={profile?.publicRepos ?? null}
            max={Math.max(20, (profile?.publicRepos ?? 0) + 10)}
            unit="Active stations built"
            color="#D9A441"
          />
          <BrassGauge
            label="Longest Streak"
            value={stats?.longestStreak ?? null}
            max={gaugeMaxStreak}
            unit="Consecutive days"
            color="#3FB584"
          />
          <BrassGauge
            label="Current Streak"
            value={stats?.currentStreak ?? null}
            max={Math.max(14, stats?.longestStreak ?? 30)}
            unit="Active track run"
            color="#F0BE59"
          />
        </div>

        {/* Secondary Mechanical Counters & Fuel Mix */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-[#F2EAD9]/12">
          {/* Counters */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-6 content-start">
            <div className="border-b border-[#F2EAD9]/10 pb-4">
              <p className="font-mono text-xs text-[#ABA393]">Total Stars Earned</p>
              <p className="mt-1.5 font-mono text-3xl sm:text-4xl font-semibold text-[#F0BE59]">
                <AnimatedCounter value={totalStars} />
              </p>
            </div>
            <div className="border-b border-[#F2EAD9]/10 pb-4">
              <p className="font-mono text-xs text-[#ABA393]">Pull Requests</p>
              <p className="mt-1.5 font-mono text-3xl sm:text-4xl font-semibold text-[#F2EAD9]">
                <AnimatedCounter value={profile?.pullRequestsCount ?? null} />
              </p>
            </div>
            <div className="border-b border-[#F2EAD9]/10 pb-4">
              <p className="font-mono text-xs text-[#ABA393]">Active Days ({selectedYear})</p>
              <p className="mt-1.5 font-mono text-3xl sm:text-4xl font-semibold text-[#3FB584]">
                <AnimatedCounter value={stats?.activeDays ?? null} />
              </p>
            </div>
            <div className="border-b border-[#F2EAD9]/10 pb-4">
              <p className="font-mono text-xs text-[#ABA393]">Followers</p>
              <p className="mt-1.5 font-mono text-3xl sm:text-4xl font-semibold text-[#F2EAD9]">
                <AnimatedCounter value={profile?.followers ?? null} />
              </p>
            </div>
          </div>

          {/* Most-Used Programming Languages Boiler Bars */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between gap-4 mb-5">
              <h3 className="font-display text-2xl font-semibold text-[#F2EAD9]">
                Locomotive Fuel Mix
              </h3>
              <span className="font-mono text-xs text-[#ABA393]">
                By repository primary language
              </span>
            </div>

            {languages.length === 0 ? (
              <p className="text-sm text-[#ABA393]">
                Language readings will appear once public repositories finish loading.
              </p>
            ) : (
              <div className="space-y-4">
                {languages.map((lang) => (
                  <div key={lang.language}>
                    <div className="flex items-center justify-between text-xs font-mono mb-1.5 tabular-nums">
                      <span className="text-[#F2EAD9] font-medium">{lang.language}</span>
                      <span className="text-[#ABA393]">
                        {lang.count} {lang.count === 1 ? 'repo' : 'repos'} · {lang.percentage}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#17201C] rounded-xs overflow-hidden">
                      <div
                        className="h-full transition-all duration-700"
                        style={{
                          width: `${Math.max(4, lang.percentage)}%`,
                          backgroundColor: lang.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
