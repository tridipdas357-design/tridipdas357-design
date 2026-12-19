import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Volume2, VolumeX, Ticket, Wind, Clock } from 'lucide-react';
import type { GitHubProfile, SignalAspect } from '../types/github';
import { ASSETS, PROFILE_CONFIG, SIGNAL_META } from '../config/profile';
import { SteamLocomotive } from './SteamLocomotive';

interface HeroDepartureProps {
  profile: GitHubProfile | null;
  yearTotalContributions: number | null;
  selectedYear: number;
  signal: SignalAspect;
  soundOn: boolean;
  onToggleSound: () => void;
  onWhistle: () => void;
  whistleBurst: number;
  onBoardClick: () => void;
  onOpenTicketGenerator: () => void;
}

export function HeroDeparture({
  profile,
  yearTotalContributions,
  selectedYear,
  signal,
  soundOn,
  onToggleSound,
  onWhistle,
  whistleBurst,
  onBoardClick,
  onOpenTicketGenerator,
}: HeroDepartureProps) {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const formattedTime = clock.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const activeSignal = SIGNAL_META[signal];

  const boardMetrics = [
    {
      label: `Contributions · ${selectedYear}`,
      value: yearTotalContributions !== null ? yearTotalContributions.toLocaleString() : '—',
    },
    {
      label: 'Public Repositories',
      value: profile ? profile.publicRepos.toLocaleString() : '—',
    },
    {
      label: 'Followers',
      value: profile ? profile.followers.toLocaleString() : '—',
    },
    {
      label: 'Following',
      value: profile ? profile.following.toLocaleString() : '—',
    },
  ];

  return (
    <section
      id="top"
      className="relative min-h-[100svh] flex flex-col justify-between pt-20 overflow-hidden bg-[#0B0D0C]"
    >
      {/* Atmospheric night station photograph */}
      <div className="absolute inset-0">
        <img
          src={ASSETS.heroStationNight}
          alt="Heritage railway station platform illuminated by brass lamps at night"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-50"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,13,12,0.88) 0%, rgba(11,13,12,0.58) 38%, rgba(11,13,12,0.86) 76%, #0B0D0C 100%)',
          }}
        />
      </div>

      {/* Main Departure Typography & Station Controls */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 sm:px-8 pt-6 sm:pt-12">
        {/* Quiet Station Bar: Clock, Whistle, Sound, Ticket Generator */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F2EAD9]/12">
          <div className="flex items-center gap-3 text-xs font-mono text-[#ABA393] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#D9A441]" aria-hidden="true" />
            <span className="text-[#F2EAD9] tracking-wider">{formattedTime}</span>
            <span aria-hidden="true">·</span>
            <span>Train No. {PROFILE_CONFIG.trainNumber}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              type="button"
              onClick={onWhistle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F2EAD9] bg-[#161D1A]/85 hover:bg-[#1E4335] border border-[#F2EAD9]/15 rounded transition-colors whitespace-nowrap shrink-0"
            >
              <Wind className="w-3.5 h-3.5 text-[#D9A441]" aria-hidden="true" />
              Whistle
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundOn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F2EAD9] bg-[#161D1A]/85 hover:bg-[#1E4335] border border-[#F2EAD9]/15 rounded transition-colors whitespace-nowrap shrink-0"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5 text-[#3FB584]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#ABA393]" aria-hidden="true" />
              )}
              {soundOn ? 'Sound On' : 'Sound Off'}
            </button>
            <button
              type="button"
              onClick={onOpenTicketGenerator}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B0D0C] bg-[#EFE4CA] hover:bg-[#F7EED7] rounded transition-colors whitespace-nowrap shrink-0"
            >
              <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
              Issue Ticket
            </button>
          </div>
        </div>

        {/* Hero Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8 sm:pt-12 pb-4 items-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8"
          >
            <p className="text-xs sm:text-sm font-mono tracking-[0.14em] text-[#D9A441] tabular-nums">
              Train No. {PROFILE_CONFIG.trainNumber} · Platform 01
            </p>
            <h1
              className="mt-3 font-display text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[1.03] font-semibold text-[#F2EAD9]"
              style={{ textWrap: 'balance' }}
            >
              {PROFILE_CONFIG.trainName}
            </h1>
            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#CFC8BA]">
              {PROFILE_CONFIG.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBoardClick}
                className="group inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-[#0B0D0C] bg-[#D9A441] hover:bg-[#F0BE59] rounded transition-colors whitespace-nowrap shrink-0"
              >
                Board the Train
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <a
                href={profile?.htmlUrl || PROFILE_CONFIG.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#F2EAD9] border border-[#F2EAD9]/20 hover:border-[#D9A441]/60 rounded transition-colors whitespace-nowrap shrink-0"
              >
                @{profile?.login || PROFILE_CONFIG.githubUsername}
              </a>
            </div>
          </motion.div>

          {/* Driver / Manifest Ledger */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 border border-[#F2EAD9]/14 bg-[#111614]/88 p-5 sm:p-6 rounded-sm"
          >
            <div className="flex items-center gap-4 pb-4 border-b border-[#F2EAD9]/10">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-sm object-cover border border-[#D9A441]/40 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-sm bg-[#153026] border border-[#D9A441]/40 flex items-center justify-center font-display text-lg text-[#F0BE59] shrink-0">
                  TD
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-mono text-[#ABA393]">Driver</p>
                <p className="text-base font-semibold text-[#F2EAD9] truncate">
                  {PROFILE_CONFIG.driverName}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#ABA393]">Destination</dt>
                <dd className="font-medium text-[#F2EAD9] text-right">
                  {PROFILE_CONFIG.destination}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#ABA393]">Current Status</dt>
                <dd
                  className="font-mono text-xs tracking-wide font-semibold text-right"
                  style={{ color: activeSignal.color }}
                >
                  {activeSignal.label} · {activeSignal.statusText}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#ABA393]">Line Code</dt>
                <dd className="font-mono text-xs text-[#D9A441] tabular-nums">
                  {PROFILE_CONFIG.originCode} → {PROFILE_CONFIG.destinationCode}
                </dd>
              </div>
            </dl>
          </motion.div>
        </div>
      </div>

      {/* Animated Steam Locomotive spanning horizontally */}
      <div className="relative z-10 w-full mt-2">
        <SteamLocomotive
          signal={signal}
          whistleBurst={whistleBurst}
          paused={signal === 'red'}
        />
      </div>

      {/* Full-Width Departure Board (Real GitHub Metrics) */}
      <div className="relative z-10 bg-[#0E1311] border-y border-[#F2EAD9]/12">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#F2EAD9]/10">
            {boardMetrics.map((m) => (
              <div key={m.label} className="py-5 sm:py-6 px-2 lg:px-6 first:lg:pl-0 last:lg:pr-0">
                <p className="text-xs font-mono text-[#ABA393] tracking-wide">{m.label}</p>
                <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold text-[#F0BE59] tabular-nums">
                  {m.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
