import { Github, Linkedin, Mail, ArrowUpRight, Ticket } from 'lucide-react';
import { ASSETS, PROFILE_CONFIG } from '../config/profile';

interface FooterTunnelProps {
  onOpenTicketGenerator: () => void;
}

export function FooterTunnel({ onOpenTicketGenerator }: FooterTunnelProps) {
  return (
    <footer className="relative overflow-hidden bg-[#080A09]">
      {/* Night tunnel backdrop */}
      <div className="absolute inset-0">
        <img
          src={ASSETS.tunnelDepartureNight}
          alt="Steel railway tracks curving into a dark arched stone tunnel at night"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-50"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #0B0D0C 0%, rgba(11,13,12,0.72) 38%, rgba(8,10,9,0.88) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 pt-24 pb-12 text-center">
        {/* Heritage Station Sign */}
        <div className="inline-block border-2 border-[#D9A441]/70 bg-[#132921]/92 px-8 sm:px-14 py-7 rounded-sm shadow-2xl">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#F0BE59]">
            FINAL DESTINATION
          </p>
          <h2
            className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#F2EAD9]"
            style={{ textWrap: 'balance' }}
          >
            The Journey Never Ends.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#CFC8BA]">
            {PROFILE_CONFIG.driverName} · Software Engineer in Progress
          </p>
        </div>

        {/* Links */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-[#CFC8BA]">
          <a
            href={PROFILE_CONFIG.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 hover:text-[#F0BE59] transition-colors"
          >
            <Github className="w-4 h-4" aria-hidden="true" />
            GitHub
          </a>
          <a
            href={PROFILE_CONFIG.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 hover:text-[#F0BE59] transition-colors"
          >
            <Linkedin className="w-4 h-4" aria-hidden="true" />
            LinkedIn
          </a>
          <a
            href={PROFILE_CONFIG.links.email}
            className="inline-flex items-center gap-2 hover:text-[#F0BE59] transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Email
          </a>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 hover:text-[#F0BE59] transition-colors"
          >
            Portfolio
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onOpenTicketGenerator}
            className="inline-flex items-center gap-2 text-[#F0BE59] hover:text-[#FFE39C] transition-colors"
          >
            <Ticket className="w-4 h-4" aria-hidden="true" />
            Ticket Generator
          </button>
        </div>

        {/* Animated miniature train disappearing into arched stone tunnel */}
        <div className="relative mt-14 max-w-3xl mx-auto h-24 overflow-hidden">
          <svg viewBox="0 0 800 96" className="w-full h-full block" aria-hidden="true">
            {/* Rail line */}
            <rect x="0" y="76" width="800" height="3" fill="#46524B" />
            <rect x="0" y="83" width="800" height="2" fill="#2A332E" />
            {Array.from({ length: 42 }).map((_, i) => (
              <rect key={i} x={i * 20} y="79" width="8" height="6" fill="#2D251D" />
            ))}

            {/* Animated train passing into tunnel portal */}
            <g className="anim-tunnel-train">
              <g transform="translate(180, 48)">
                {/* Tail coach */}
                <rect x="0" y="10" width="46" height="17" rx="1.5" fill="#153026" stroke="#D9A441" strokeWidth="0.9" />
                <rect x="6" y="14" width="7" height="5" fill="#F0BE59" opacity="0.8" />
                <rect x="19" y="14" width="7" height="5" fill="#F0BE59" opacity="0.8" />
                <rect x="32" y="14" width="7" height="5" fill="#F0BE59" opacity="0.8" />
                <circle cx="11" cy="28" r="3" fill="#1A211D" stroke="#ABA393" strokeWidth="1" />
                <circle cx="35" cy="28" r="3" fill="#1A211D" stroke="#ABA393" strokeWidth="1" />
                {/* Mid coach */}
                <rect x="50" y="10" width="46" height="17" rx="1.5" fill="#153026" stroke="#D9A441" strokeWidth="0.9" />
                <rect x="56" y="14" width="7" height="5" fill="#F0BE59" opacity="0.8" />
                <rect x="69" y="14" width="7" height="5" fill="#F0BE59" opacity="0.8" />
                <rect x="82" y="14" width="7" height="5" fill="#F0BE59" opacity="0.8" />
                <circle cx="61" cy="28" r="3" fill="#1A211D" stroke="#ABA393" strokeWidth="1" />
                <circle cx="85" cy="28" r="3" fill="#1A211D" stroke="#ABA393" strokeWidth="1" />
                {/* Locomotive */}
                <rect x="100" y="7" width="18" height="20" rx="1" fill="#18382B" stroke="#D9A441" strokeWidth="0.9" />
                <rect x="118" y="11" width="32" height="15" rx="1.5" fill="#132920" stroke="#D9A441" strokeWidth="0.8" />
                <rect x="140" y="4" width="5" height="7" fill="#202824" />
                <circle cx="151" cy="14" r="2.2" fill="#FFF2C2" />
                <circle cx="111" cy="28" r="3.5" fill="#1A211D" stroke="#D9A441" strokeWidth="1" />
                <circle cx="129" cy="28" r="3.5" fill="#1A211D" stroke="#D9A441" strokeWidth="1" />
                <circle cx="143" cy="29" r="2.5" fill="#1A211D" stroke="#ABA393" strokeWidth="1" />
                {/* Warm headlight glow */}
                <polygon points="152,13 190,2 190,26 152,16" fill="#F0BE59" opacity="0.22" />
              </g>
            </g>

            {/* Right-side Stone Tunnel Portal masking the exiting train */}
            <g transform="translate(610, 6)">
              <path
                d="M0 78 L0 10 L190 10 L190 78 Z"
                fill="#0A0D0C"
              />
              <path
                d="M0 78 L0 14 Q36 6, 80 14 L80 78 Z"
                fill="#181F1C"
                stroke="#3A4741"
                strokeWidth="1.2"
              />
              <path
                d="M12 78 L12 42 A28 28 0 0 1 68 42 L68 78 Z"
                fill="#040505"
                stroke="#4D5B54"
                strokeWidth="2"
              />
              {/* Emerald tunnel entrance lantern */}
              <circle cx="80" cy="40" r="3" fill="#3FB584" />
              <circle cx="80" cy="40" r="9" fill="#3FB584" opacity="0.22" />
            </g>
          </svg>
        </div>

        <p className="mt-6 font-mono text-[11px] text-[#7E7A70]">
          Train No. {PROFILE_CONFIG.trainNumber} · Built with real GitHub data for @{PROFILE_CONFIG.githubUsername}
        </p>
      </div>
    </footer>
  );
}
