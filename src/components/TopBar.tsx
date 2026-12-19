import { useEffect, useState } from 'react';

interface TopBarProps {
  onBoardClick: () => void;
}

export function TopBar({ onBoardClick }: TopBarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0B0D0C]/92 backdrop-blur-md border-b border-[#F2EAD9]/10'
          : 'bg-gradient-to-b from-[#0B0D0C]/85 to-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1280px] flex items-center justify-between gap-8 px-5 sm:px-8 h-16">
        {/* Zone 1: Single wordmark element */}
        <a
          href="#top"
          className="font-display text-lg font-semibold text-[#F2EAD9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A441] rounded"
        >
          Contribution Express
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#ABA393]"
        >
          <a
            href="#track"
            className="hover:text-[#F2EAD9] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D9A441]"
          >
            Track
          </a>
          <a
            href="#journey"
            className="hover:text-[#F2EAD9] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D9A441]"
          >
            Route
          </a>
          <a
            href="#repositories"
            className="hover:text-[#F2EAD9] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D9A441]"
          >
            Stations
          </a>
          <a
            href="#engine"
            className="hover:text-[#F2EAD9] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D9A441]"
          >
            Engine
          </a>
          <a
            href="#signals"
            className="hover:text-[#F2EAD9] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D9A441]"
          >
            Signals
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onBoardClick}
          className="px-4 py-2 text-xs font-semibold tracking-wide text-[#0B0D0C] bg-[#D9A441] hover:bg-[#F0BE59] rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2EAD9]"
        >
          Board Train
        </button>
      </div>
    </header>
  );
}
