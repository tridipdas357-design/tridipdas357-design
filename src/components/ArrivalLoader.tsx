import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROFILE_CONFIG } from '../config/profile';

interface ArrivalLoaderProps {
  ready: boolean;
  onComplete: () => void;
}

export function ArrivalLoader({ ready, onComplete }: ArrivalLoaderProps) {
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setMinElapsed(true), 1250);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready && minElapsed) {
      const done = window.setTimeout(onComplete, 260);
      return () => window.clearTimeout(done);
    }
  }, [ready, minElapsed, onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        key="arrival-loader"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090B0A] text-[#F2EAD9] overflow-hidden"
        role="status"
        aria-label="Train arriving at Platform 01"
      >
        <div className="rail-grain fixed inset-0" />

        {/* Subtle platform glow */}
        <div
          className="absolute inset-x-0 bottom-0 h-56 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 100%, rgba(217, 164, 65, 0.14), transparent 70%)',
          }}
        />

        <div className="relative z-10 w-full max-w-xl px-6 text-center">
          <p className="font-mono text-xs tracking-[0.22em] text-[#D9A441] tabular-nums mb-3">
            PLATFORM 01 · TRAIN NO. {PROFILE_CONFIG.trainNumber}
          </p>
          <h1
            className="font-display text-3xl sm:text-4xl font-semibold text-[#F2EAD9]"
            style={{ textWrap: 'balance' }}
          >
            {PROFILE_CONFIG.trainName}
          </h1>
          <p className="mt-3 text-sm text-[#ABA393]">
            Arriving at Departure Station…
          </p>

          {/* Animated miniature locomotive gliding across steel rail */}
          <div className="relative mt-10 h-16 overflow-hidden">
            {/* Rail line */}
            <div className="absolute inset-x-0 bottom-2 h-[2px] bg-[#2B3731]" />
            <div className="absolute inset-x-0 bottom-1 h-[3px] flex gap-4 overflow-hidden opacity-60">
              {Array.from({ length: 28 }).map((_, i) => (
                <span key={i} className="w-3 h-[3px] bg-[#3E352A] shrink-0" />
              ))}
            </div>

            <motion.div
              initial={{ x: '-110%' }}
              animate={{ x: ready ? '110%' : '20%' }}
              transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-[9px] left-1/2 -translate-x-1/2"
            >
              <svg width="160" height="44" viewBox="0 0 160 44" fill="none" aria-hidden="true">
                {/* Headlight cone */}
                <path d="M126 17 L160 4 L160 34 Z" fill="url(#loaderBeam)" />
                {/* Carriage */}
                <rect x="6" y="16" width="44" height="19" rx="2" fill="#153026" stroke="#D9A441" strokeWidth="1" />
                <rect x="12" y="21" width="8" height="6" rx="1" fill="#F0BE59" opacity="0.85" />
                <rect x="24" y="21" width="8" height="6" rx="1" fill="#F0BE59" opacity="0.85" />
                <rect x="36" y="21" width="8" height="6" rx="1" fill="#F0BE59" opacity="0.85" />
                <circle cx="16" cy="38" r="4" fill="#1F2823" stroke="#ABA393" strokeWidth="1.2" />
                <circle cx="40" cy="38" r="4" fill="#1F2823" stroke="#ABA393" strokeWidth="1.2" />
                {/* Coupler */}
                <line x1="50" y1="30" x2="58" y2="30" stroke="#D9A441" strokeWidth="2" />
                {/* Locomotive */}
                <rect x="58" y="12" width="24" height="23" rx="1.5" fill="#18382B" stroke="#D9A441" strokeWidth="1" />
                <rect x="63" y="16" width="12" height="8" rx="1" fill="#F0BE59" opacity="0.8" />
                <rect x="82" y="16" width="42" height="16" rx="2" fill="#142B22" stroke="#D9A441" strokeWidth="0.9" />
                <rect x="110" y="6" width="8" height="10" fill="#1D2621" stroke="#D9A441" strokeWidth="0.8" />
                <polygon points="124,25 134,35 124,35" fill="#2A342F" />
                <circle cx="126" cy="18" r="2.5" fill="#FFE6A3" />
                <circle cx="69" cy="38" r="5" fill="#1F2823" stroke="#D9A441" strokeWidth="1.4" />
                <circle cx="88" cy="38" r="5.5" fill="#1F2823" stroke="#D9A441" strokeWidth="1.4" />
                <circle cx="106" cy="38" r="5.5" fill="#1F2823" stroke="#D9A441" strokeWidth="1.4" />
                <circle cx="120" cy="39" r="3.5" fill="#1F2823" stroke="#ABA393" strokeWidth="1.2" />
                <defs>
                  <linearGradient id="loaderBeam" x1="126" y1="18" x2="160" y2="18" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F0BE59" stopOpacity="0.65" />
                    <stop offset="1" stopColor="#F0BE59" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="mt-8 px-4 py-2 text-xs font-mono tracking-wider text-[#ABA393] hover:text-[#F2EAD9] border border-[#F2EAD9]/15 hover:border-[#D9A441]/50 rounded transition-colors whitespace-nowrap"
          >
            Enter station
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
