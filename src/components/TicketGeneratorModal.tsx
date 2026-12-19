import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Download,
  Share2,
  Check,
  Search,
  Loader2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import type { ContributionsPayload, GitHubProfile, ReposPayload } from '../types/github';
import { PROFILE_CONFIG } from '../config/profile';
import { railwaySound } from '../utils/railwaySound';

export interface TicketInitialParams {
  username?: string;
  trainNumber?: string;
  destination?: string;
  travelClass?: string;
}

interface TicketGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  defaultProfile: GitHubProfile | null;
  defaultReposData: ReposPayload | null;
  defaultContributions: ContributionsPayload | null;
  initialParams?: TicketInitialParams | null;
}

interface TicketData {
  profile: GitHubProfile;
  totalStars: number;
  contributions: number;
  longestStreak: number;
  year: number;
}

const TRAVEL_CLASSES = [
  'First Class Sleeper',
  'Executive Chair Car',
  'Heritage Coupe',
  'Express General',
] as const;

function makeDeterministicBars(seed: string, count = 34): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    hash ^= i * 31;
    hash = Math.imul(hash, 16777619);
    const val = Math.abs(hash) % 4;
    bars.push(val === 0 ? 1 : val === 1 ? 2 : val === 2 ? 3 : 4);
  }
  return bars;
}

function deriveCode(text: string, fallback = 'STN'): string {
  const letters = text.replace(/[^a-zA-Z]/g, '').toUpperCase();
  if (letters.length >= 3) return letters.slice(0, 3);
  return (letters + fallback).slice(0, 3);
}

function makeSerial(login: string, trainNumber: string, year: number): string {
  let hash = 0;
  const s = `${login}-${trainNumber}-${year}`;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return `EX-${String((hash % 900000) + 100000)}-${year}`;
}

export function TicketGeneratorModal({
  open,
  onClose,
  defaultProfile,
  defaultReposData,
  defaultContributions,
  initialParams,
}: TicketGeneratorModalProps) {
  const currentYear = new Date().getUTCFullYear();
  const [usernameInput, setUsernameInput] = useState(
    initialParams?.username || PROFILE_CONFIG.githubUsername
  );
  const [trainNumber, setTrainNumber] = useState(
    initialParams?.trainNumber || PROFILE_CONFIG.trainNumber
  );
  const [trainName, setTrainName] = useState<string>(PROFILE_CONFIG.trainName);
  const [destination, setDestination] = useState(
    initialParams?.destination || PROFILE_CONFIG.destination
  );
  const [travelClass, setTravelClass] = useState(
    initialParams?.travelClass || TRAVEL_CLASSES[0]
  );

  const [ticketData, setTicketData] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared'>('idle');

  const fetchForUser = useCallback(
    async (rawUsername: string) => {
      const clean = rawUsername.trim().replace(/^@/, '');
      if (!clean) {
        setError('Enter a GitHub username to issue a boarding pass.');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [profileRes, reposRes, contribRes] = await Promise.all([
          fetch(`/api/github/profile?username=${encodeURIComponent(clean)}`),
          fetch(`/api/github/repos?username=${encodeURIComponent(clean)}`),
          fetch(`/api/github/contributions?username=${encodeURIComponent(clean)}&year=${currentYear}`),
        ]);

        if (!profileRes.ok) {
          const errJson = (await profileRes.json().catch(() => null)) as { error?: string } | null;
          throw new Error(errJson?.error || `Could not find GitHub user "${clean}".`);
        }

        const profile = (await profileRes.json()) as GitHubProfile;
        const repos = reposRes.ok ? ((await reposRes.json()) as ReposPayload) : null;
        const contribs = contribRes.ok
          ? ((await contribRes.json()) as ContributionsPayload)
          : null;

        setTicketData({
          profile,
          totalStars: repos?.totalStars ?? 0,
          contributions: contribs?.stats.total ?? 0,
          longestStreak: contribs?.stats.longestStreak ?? 0,
          year: contribs?.year ?? currentYear,
        });
        railwaySound.playTicketPunch();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to fetch GitHub data right now.');
      } finally {
        setLoading(false);
      }
    },
    [currentYear]
  );

  useEffect(() => {
    if (!open) return;

    const requestedUser = initialParams?.username?.trim();
    if (requestedUser && requestedUser.toLowerCase() !== defaultProfile?.login.toLowerCase()) {
      setUsernameInput(requestedUser);
      if (initialParams?.trainNumber) setTrainNumber(initialParams.trainNumber);
      if (initialParams?.destination) setDestination(initialParams.destination);
      if (initialParams?.travelClass) setTravelClass(initialParams.travelClass);
      fetchForUser(requestedUser);
      return;
    }

    if (!ticketData && defaultProfile) {
      setTicketData({
        profile: defaultProfile,
        totalStars: defaultReposData?.totalStars ?? 0,
        contributions: defaultContributions?.stats.total ?? 0,
        longestStreak: defaultContributions?.stats.longestStreak ?? 0,
        year: defaultContributions?.year ?? currentYear,
      });
    }
  }, [
    open,
    initialParams,
    defaultProfile,
    defaultReposData,
    defaultContributions,
    ticketData,
    currentYear,
    fetchForUser,
  ]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const barcodeBars = useMemo(() => {
    const login = ticketData?.profile.login || usernameInput || 'express';
    return makeDeterministicBars(`${login}-${trainNumber}-${destination}`, 36);
  }, [ticketData?.profile.login, usernameInput, trainNumber, destination]);

  const serialNumber = useMemo(() => {
    const login = ticketData?.profile.login || usernameInput || 'express';
    return makeSerial(login, trainNumber || '357', ticketData?.year ?? currentYear);
  }, [ticketData?.profile.login, ticketData?.year, usernameInput, trainNumber, currentYear]);

  const originCode = useMemo(
    () => deriveCode(ticketData?.profile.login || usernameInput || 'GHB', 'GHB'),
    [ticketData?.profile.login, usernameInput]
  );
  const destCode = useMemo(() => deriveCode(destination || 'SWE', 'SWE'), [destination]);
  const issueDate = useMemo(
    () =>
      new Date()
        .toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
        .toUpperCase(),
    []
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchForUser(usernameInput);
  };

  const handleDownloadPng = async () => {
    if (!ticketData) return;
    setDownloading(true);
    try {
      const width = 1480;
      const height = 640;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      ctx.fillStyle = '#090E1A';
      ctx.fillRect(0, 0, width, height);

      const tx = 36;
      const ty = 36;
      const tw = width - 72;
      const th = height - 72;
      const stubX = tx + 980;

      // Crisp linen ticket stock
      ctx.fillStyle = '#F5F3EE';
      ctx.fillRect(tx, ty, tw, th);

      // Prussian Navy header
      ctx.fillStyle = '#101E38';
      ctx.fillRect(tx, ty, tw, 112);

      // Signal Crimson express stripe
      ctx.fillStyle = '#E85D4A';
      ctx.fillRect(tx, ty + 112, tw, 6);

      ctx.strokeStyle = 'rgba(36, 51, 84, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx + 16, ty + 16, tw - 32, th - 32);

      ctx.fillStyle = '#4DA8DA';
      ctx.font = '600 18px "IBM Plex Mono", monospace';
      ctx.fillText(
        `${(trainName || PROFILE_CONFIG.trainName).toUpperCase()}  ·  RAILWAY BOARDING PASS`,
        tx + 42,
        ty + 50
      );
      ctx.fillStyle = '#F1F5FA';
      ctx.font = '700 39px "Barlow Condensed", sans-serif';
      ctx.fillText(`Train No. ${trainNumber || '357'}`, tx + 42, ty + 90);

      ctx.fillStyle = '#4DA8DA';
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.fillText('PASSENGER STUB', stubX + 38, ty + 52);
      ctx.fillStyle = '#F1F5FA';
      ctx.font = '600 30px "Barlow Condensed", sans-serif';
      ctx.fillText(travelClass, stubX + 38, ty + 88);

      // Perforation punch notches
      ctx.fillStyle = '#090E1A';
      ctx.beginPath();
      ctx.arc(stubX, ty, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(stubX, ty + th, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = 'rgba(70, 88, 117, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(stubX, ty + 26);
      ctx.lineTo(stubX, ty + th - 26);
      ctx.stroke();
      ctx.restore();

      let avatarDrawn = false;
      if (ticketData.profile.avatarUrl) {
        try {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error('avatar blocked'));
            img.src = ticketData.profile.avatarUrl;
          });
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(tx + 42, ty + 148, 88, 88, 6);
          ctx.clip();
          ctx.drawImage(img, tx + 42, ty + 148, 88, 88);
          ctx.restore();
          ctx.strokeStyle = '#243354';
          ctx.lineWidth = 2;
          ctx.strokeRect(tx + 42, ty + 148, 88, 88);
          avatarDrawn = true;
        } catch {
          avatarDrawn = false;
        }
      }
      if (!avatarDrawn) {
        ctx.fillStyle = '#101E38';
        ctx.fillRect(tx + 42, ty + 148, 88, 88);
        ctx.strokeStyle = '#E85D4A';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx + 42, ty + 148, 88, 88);
        ctx.fillStyle = '#F1F5FA';
        ctx.font = '700 36px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(originCode.slice(0, 2), tx + 86, ty + 203);
        ctx.textAlign = 'left';
      }

      ctx.fillStyle = '#526480';
      ctx.font = '500 15px "IBM Plex Mono", monospace';
      ctx.fillText('PASSENGER', tx + 154, ty + 170);

      ctx.fillStyle = '#101E38';
      ctx.font = '700 46px "Barlow Condensed", sans-serif';
      ctx.fillText(ticketData.profile.name.slice(0, 28), tx + 154, ty + 214);

      ctx.fillStyle = '#465875';
      ctx.font = '500 20px "IBM Plex Mono", monospace';
      ctx.fillText(`@${ticketData.profile.login}`, tx + 154, ty + 244);

      ctx.fillStyle = '#526480';
      ctx.font = '500 14px "IBM Plex Mono", monospace';
      ctx.fillText('FROM', tx + 42, ty + 294);
      ctx.fillText('DESTINATION', tx + 350, ty + 294);

      ctx.fillStyle = '#101E38';
      ctx.font = '700 62px "Barlow Condensed", sans-serif';
      ctx.fillText(originCode, tx + 42, ty + 348);
      ctx.fillText(destCode, tx + 350, ty + 348);

      ctx.fillStyle = '#465875';
      ctx.font = '500 18px "Barlow", sans-serif';
      ctx.fillText('GitHub Station', tx + 42, ty + 378);
      ctx.fillText((destination || 'Software Engineer').slice(0, 32), tx + 350, ty + 378);

      ctx.strokeStyle = '#E85D4A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx + 184, ty + 332);
      ctx.lineTo(tx + 324, ty + 332);
      ctx.stroke();
      ctx.fillStyle = '#E85D4A';
      ctx.beginPath();
      ctx.moveTo(tx + 328, ty + 332);
      ctx.lineTo(tx + 314, ty + 323);
      ctx.lineTo(tx + 314, ty + 341);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = 'rgba(70, 88, 117, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(tx + 42, ty + 412);
      ctx.lineTo(stubX - 42, ty + 412);
      ctx.stroke();
      ctx.restore();

      const statsRow = [
        { label: `MILES (${ticketData.year})`, value: ticketData.contributions.toLocaleString() },
        { label: 'PUBLIC REPOS', value: ticketData.profile.publicRepos.toLocaleString() },
        { label: 'STARS', value: ticketData.totalStars.toLocaleString() },
        { label: 'FOLLOWERS', value: ticketData.profile.followers.toLocaleString() },
        { label: 'MAX STREAK', value: `${ticketData.longestStreak}d` },
      ];
      statsRow.forEach((s, idx) => {
        const sx = tx + 42 + idx * 182;
        ctx.fillStyle = '#526480';
        ctx.font = '500 13px "IBM Plex Mono", monospace';
        ctx.fillText(s.label, sx, ty + 448);
        ctx.fillStyle = '#101E38';
        ctx.font = '600 32px "IBM Plex Mono", monospace';
        ctx.fillText(s.value, sx, ty + 488);
      });

      ctx.fillStyle = '#526480';
      ctx.font = '500 14px "IBM Plex Mono", monospace';
      ctx.fillText(`SERIAL: ${serialNumber}   ·   ISSUED ${issueDate}`, tx + 42, ty + 530);

      // Crimson seal stamp
      ctx.save();
      ctx.translate(stubX + 210, ty + 232);
      ctx.rotate(-0.18);
      ctx.strokeStyle = 'rgba(232, 93, 74, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#D44A3A';
      ctx.textAlign = 'center';
      ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.fillText('VERIFIED', 0, -24);
      ctx.font = '700 23px "Barlow Condensed", sans-serif';
      ctx.fillText(`NO. ${trainNumber || '357'}`, 0, 4);
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText(issueDate, 0, 26);
      ctx.restore();

      ctx.fillStyle = '#526480';
      ctx.font = '500 13px "IBM Plex Mono", monospace';
      ctx.fillText('SEAT / TRACK', stubX + 38, ty + 356);
      ctx.fillStyle = '#101E38';
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.fillText(`${originCode} → ${destCode}`, stubX + 38, ty + 386);

      let bx = stubX + 38;
      const by = ty + 428;
      barcodeBars.forEach((w, idx) => {
        const bw = w * 2.1;
        if (idx % 2 === 0) {
          ctx.fillStyle = '#101E38';
          ctx.fillRect(bx, by, bw, 66);
        }
        bx += bw + 2.8;
      });

      ctx.fillStyle = '#526480';
      ctx.font = '500 13px "IBM Plex Mono", monospace';
      ctx.fillText(serialNumber, stubX + 38, ty + 522);

      const link = document.createElement('a');
      link.download = `boarding-pass-${ticketData.profile.login}-${trainNumber || '357'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      railwaySound.playGoldenBell();
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    if (!ticketData) return;
    const url = new URL(window.location.href);
    url.searchParams.set('ticket', ticketData.profile.login);
    url.searchParams.set('train', trainNumber || '357');
    url.searchParams.set('dest', destination || PROFILE_CONFIG.destination);
    url.searchParams.set('class', travelClass);

    const shareUrl = url.toString();
    const text = `Boarding Pass issued for @${ticketData.profile.login} aboard ${trainName} (Train No. ${trainNumber}) — ${ticketData.contributions.toLocaleString()} contributions in ${ticketData.year}, ${ticketData.profile.publicRepos} repos.`;

    if (navigator.share) {
      try {
        await navigator.share({ title: `${trainName} Boarding Pass`, text, url: shareUrl });
        setShareState('shared');
        window.setTimeout(() => setShareState('idle'), 2400);
        return;
      } catch {
        // fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareState('copied');
      railwaySound.playTicketPunch();
      window.setTimeout(() => setShareState('idle'), 2400);
    } catch {
      setShareState('idle');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Railway Boarding Pass Ticket Generator"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl bg-[#0F1729] border border-[#243354] rounded-md shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#243354] bg-[#090E1A] shrink-0">
              <div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#E85D4A]">
                  TICKET OFFICE · PLATFORM 01
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F1F5FA]">
                  Boarding Pass Generator
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close ticket generator"
                className="p-2 text-[#93A4BE] hover:text-[#F1F5FA] hover:bg-white/5 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto track-scroll">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                <form onSubmit={handleFormSubmit} className="lg:col-span-4 space-y-4">
                  <div>
                    <label htmlFor="ticket-username" className="block font-mono text-xs text-[#93A4BE] mb-1.5">
                      GitHub Username
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="ticket-username"
                        type="text"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        placeholder="e.g. tridipdas357-design"
                        className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA]"
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F1F5FA] bg-[#E85D4A] hover:bg-[#F27665] disabled:opacity-50 rounded-md transition-colors shrink-0"
                      >
                        {loading ? (
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Search className="w-4 h-4" aria-hidden="true" />
                        )}
                        Fetch
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] font-mono">
                      <span className="text-[#637594]">Try:</span>
                      {[PROFILE_CONFIG.githubUsername, 'torvalds', 'gaearon'].map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => {
                            setUsernameInput(u);
                            fetchForUser(u);
                          }}
                          className="text-[#93A4BE] hover:text-[#4DA8DA] underline underline-offset-2 transition-colors"
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ticket-train-no" className="block font-mono text-xs text-[#93A4BE] mb-1.5">
                        Train No.
                      </label>
                      <input
                        id="ticket-train-no"
                        type="text"
                        maxLength={8}
                        value={trainNumber}
                        onChange={(e) => setTrainNumber(e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA] tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="ticket-class" className="block font-mono text-xs text-[#93A4BE] mb-1.5">
                        Class
                      </label>
                      <select
                        id="ticket-class"
                        value={travelClass}
                        onChange={(e) => setTravelClass(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA]"
                      >
                        {TRAVEL_CLASSES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ticket-train-name" className="block font-mono text-xs text-[#93A4BE] mb-1.5">
                      Train Name
                    </label>
                    <input
                      id="ticket-train-name"
                      type="text"
                      maxLength={36}
                      value={trainName}
                      onChange={(e) => setTrainName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA]"
                    />
                  </div>

                  <div>
                    <label htmlFor="ticket-dest" className="block font-mono text-xs text-[#93A4BE] mb-1.5">
                      Destination Station
                    </label>
                    <input
                      id="ticket-dest"
                      type="text"
                      maxLength={32}
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#090E1A] border border-[#243354] focus:border-[#4DA8DA] focus:outline-none rounded-md text-[#F1F5FA]"
                    />
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 p-3 text-xs text-[#F1F5FA] bg-[#2D1619] border border-[#E85D4A]/50 rounded-md">
                      <AlertTriangle className="w-4 h-4 text-[#E85D4A] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={!ticketData || downloading}
                      onClick={handleDownloadPng}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#F1F5FA] bg-[#E85D4A] hover:bg-[#F27665] disabled:opacity-45 rounded-md transition-colors whitespace-nowrap"
                    >
                      {downloading ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="w-4 h-4" aria-hidden="true" />
                      )}
                      Download PNG
                    </button>
                    <button
                      type="button"
                      disabled={!ticketData}
                      onClick={handleShare}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F1F5FA] bg-[#162038] hover:bg-[#1F2E4F] border border-[#243354] disabled:opacity-45 rounded-md transition-colors whitespace-nowrap"
                    >
                      {shareState === 'copied' || shareState === 'shared' ? (
                        <>
                          <Check className="w-4 h-4 text-[#38C6B0]" aria-hidden="true" />
                          {shareState === 'copied' ? 'Link Copied' : 'Shared'}
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4" aria-hidden="true" />
                          Share Ticket
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Right Column: Live Crisp Linen Boarding Pass */}
                <div className="lg:col-span-8">
                  <div className="relative ticket-surface rounded-md shadow-2xl overflow-hidden border border-[#243354]/30">
                    <div className="bg-[#101E38] text-[#F1F5FA] px-5 sm:px-7 py-4 border-b-2 border-[#E85D4A] flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] text-[#4DA8DA]">
                          {(trainName || PROFILE_CONFIG.trainName).toUpperCase()} · BOARDING PASS
                        </p>
                        <p className="font-display text-2xl font-bold mt-0.5 tabular-nums">
                          Train No. {trainNumber || '357'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-[10px] tracking-[0.16em] text-[#4DA8DA]">
                          CLASS
                        </p>
                        <p className="font-display text-base font-semibold text-[#F1F5FA]">
                          {travelClass}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 relative">
                      <div className="sm:col-span-8 p-5 sm:p-7 relative">
                        {loading ? (
                          <div className="h-64 flex flex-col items-center justify-center gap-3 text-[#465875]">
                            <Sparkles className="w-6 h-6 animate-pulse text-[#E85D4A]" aria-hidden="true" />
                            <p className="font-mono text-xs">
                              Printing fresh ticket from GitHub…
                            </p>
                          </div>
                        ) : ticketData ? (
                          <>
                            <div className="flex items-center gap-4">
                              {ticketData.profile.avatarUrl ? (
                                <img
                                  src={ticketData.profile.avatarUrl}
                                  alt={ticketData.profile.name}
                                  referrerPolicy="no-referrer"
                                  className="w-14 h-14 rounded-md object-cover border border-[#243354]/40 shrink-0"
                                />
                              ) : (
                                <div className="w-14 h-14 rounded-md bg-[#101E38] text-[#F1F5FA] flex items-center justify-center font-display font-bold text-xl shrink-0">
                                  {originCode.slice(0, 2)}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-mono text-[10px] tracking-[0.16em] text-[#526480]">
                                  PASSENGER
                                </p>
                                <h3 className="font-display text-2xl font-bold text-[#101E38] truncate">
                                  {ticketData.profile.name}
                                </h3>
                                <p className="font-mono text-xs text-[#465875]">
                                  @{ticketData.profile.login}
                                </p>
                              </div>
                            </div>

                            <div className="mt-6 flex items-center justify-between gap-4">
                              <div>
                                <p className="font-mono text-[10px] text-[#526480]">FROM</p>
                                <p className="font-display text-3xl sm:text-4xl font-bold text-[#101E38]">
                                  {originCode}
                                </p>
                                <p className="text-xs text-[#465875]">GitHub Station</p>
                              </div>

                              <div className="flex-1 flex items-center gap-2 px-2">
                                <span className="w-2 h-2 rounded-full bg-[#101E38] shrink-0" aria-hidden="true" />
                                <div className="flex-1 border-t-2 border-dashed border-[#E85D4A]/80" />
                                <span className="font-mono text-xs text-[#E85D4A]" aria-hidden="true">
                                  ▶
                                </span>
                              </div>

                              <div className="text-right">
                                <p className="font-mono text-[10px] text-[#526480]">TO</p>
                                <p className="font-display text-3xl sm:text-4xl font-bold text-[#101E38]">
                                  {destCode}
                                </p>
                                <p className="text-xs text-[#465875] truncate max-w-[140px]">
                                  {destination || 'Software Engineer'}
                                </p>
                              </div>
                            </div>

                            <div className="my-5 border-t border-dashed border-[#465875]/40" />

                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 tabular-nums">
                              <div>
                                <p className="font-mono text-[9px] text-[#526480]">
                                  MILES ({ticketData.year})
                                </p>
                                <p className="font-mono text-lg font-semibold text-[#101E38]">
                                  {ticketData.contributions.toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <p className="font-mono text-[9px] text-[#526480]">REPOS</p>
                                <p className="font-mono text-lg font-semibold text-[#101E38]">
                                  {ticketData.profile.publicRepos.toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <p className="font-mono text-[9px] text-[#526480]">STARS</p>
                                <p className="font-mono text-lg font-semibold text-[#101E38]">
                                  {ticketData.totalStars.toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <p className="font-mono text-[9px] text-[#526480]">FOLLOWERS</p>
                                <p className="font-mono text-lg font-semibold text-[#101E38]">
                                  {ticketData.profile.followers.toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <p className="font-mono text-[9px] text-[#526480]">MAX STREAK</p>
                                <p className="font-mono text-lg font-semibold text-[#101E38]">
                                  {ticketData.longestStreak}d
                                </p>
                              </div>
                            </div>

                            <p className="mt-5 font-mono text-[10px] text-[#526480] tabular-nums">
                              SERIAL: {serialNumber} · ISSUED {issueDate}
                            </p>
                          </>
                        ) : (
                          <div className="h-64 flex items-center justify-center text-sm text-[#526480]">
                            Enter any GitHub username and click Fetch to print a pass.
                          </div>
                        )}
                      </div>

                      <div className="sm:col-span-4 border-t sm:border-t-0 sm:border-l border-dashed border-[#465875]/45 p-5 sm:p-6 flex flex-col justify-between items-center text-center relative">
                        <div className="w-28 h-28 rounded-full border-2 border-[#E85D4A]/85 flex flex-col items-center justify-center -rotate-12 text-[#D44A3A] select-none my-2">
                          <span className="font-mono text-[9px] tracking-[0.18em]">VERIFIED</span>
                          <span className="font-display text-base font-bold mt-0.5 tabular-nums">
                            NO. {trainNumber || '357'}
                          </span>
                          <span className="font-mono text-[8px] mt-0.5">{issueDate}</span>
                        </div>

                        <div className="mt-4 w-full">
                          <p className="font-mono text-[10px] text-[#526480]">ROUTE</p>
                          <p className="font-mono text-sm font-semibold text-[#101E38] mt-0.5">
                            {originCode} → {destCode}
                          </p>

                          <div
                            className="mt-4 flex items-stretch justify-center gap-[2px] h-12 px-2"
                            aria-hidden="true"
                          >
                            {barcodeBars.map((w, i) => (
                              <span
                                key={i}
                                style={{
                                  width: w * 1.4,
                                  backgroundColor: i % 2 === 0 ? '#101E38' : 'transparent',
                                }}
                              />
                            ))}
                          </div>
                          <p className="mt-2 font-mono text-[9px] text-[#526480] tabular-nums truncate">
                            {serialNumber}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
