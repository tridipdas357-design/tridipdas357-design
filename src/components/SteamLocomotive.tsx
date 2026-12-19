import type { SignalAspect } from '../types/github';
import { SIGNAL_META } from '../config/profile';

interface SteamLocomotiveProps {
  signal: SignalAspect;
  whistleBurst: number;
  paused?: boolean;
}

export function SteamLocomotive({ signal, whistleBurst, paused = false }: SteamLocomotiveProps) {
  const signalColor = SIGNAL_META[signal].color;

  return (
    <div className="relative w-full select-none overflow-hidden" aria-hidden="true">
      <svg
        viewBox="0 0 1440 240"
        fill="none"
        className="w-full h-auto block"
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <linearGradient id="headlightCone" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FFE9AD" stopOpacity="0.58" />
            <stop offset="45%" stopColor="#F0BE59" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#F0BE59" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="boilerGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#214839" />
            <stop offset="45%" stopColor="#142E24" />
            <stop offset="100%" stopColor="#0C1B15" />
          </linearGradient>
          <linearGradient id="coachGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E4133" />
            <stop offset="60%" stopColor="#122920" />
            <stop offset="100%" stopColor="#0B1813" />
          </linearGradient>
          <linearGradient id="brassBand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2CE7E" />
            <stop offset="50%" stopColor="#D9A441" />
            <stop offset="100%" stopColor="#8F6722" />
          </linearGradient>
          <radialGradient id="signalGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={signalColor} stopOpacity="0.85" />
            <stop offset="55%" stopColor={signalColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={signalColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Distant railway signal gantry */}
        <g transform="translate(1155, 22)">
          <rect x="20" y="28" width="7" height="172" fill="#1F2723" stroke="#36423C" strokeWidth="1" />
          <rect x="2" y="24" width="44" height="5" fill="#2A342F" />
          {/* Signal head */}
          <rect x="10" y="28" width="26" height="64" rx="4" fill="#111513" stroke="#3B4741" strokeWidth="1.2" />
          <circle cx="23" cy="43" r="6" fill={signal === 'red' ? '#C93B3B' : '#261414'} />
          <circle cx="23" cy="60" r="6" fill={signal === 'yellow' ? '#F0BE59' : '#2B2312'} />
          <circle cx="23" cy="77" r="6" fill={signal === 'green' ? '#3FB584' : '#10241B'} />
          {/* Active glow */}
          <circle
            cx="23"
            cy={signal === 'red' ? 43 : signal === 'yellow' ? 60 : 77}
            r="22"
            fill="url(#signalGlow)"
            className="anim-signal"
          />
        </g>

        {/* Animated Railway Crossing Barrier on right side */}
        <g transform="translate(1285, 114)">
          <rect x="-4" y="0" width="12" height="86" fill="#222B27" stroke="#3A4741" strokeWidth="1" />
          {/* Crossing lamp crossbuck */}
          <line x1="-18" y1="8" x2="22" y2="30" stroke="#F2EAD9" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          <line x1="22" y1="8" x2="-18" y2="30" stroke="#F2EAD9" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
          <circle cx="-10" cy="28" r="3.5" fill={signal === 'red' ? '#C93B3B' : '#532525'} />
          <circle cx="14" cy="28" r="3.5" fill={signal === 'red' ? '#C93B3B' : '#532525'} />
          {/* Pivoting barrier arm */}
          <g
            style={{
              transformOrigin: '2px 54px',
              transform: signal === 'red' ? 'rotate(-2deg)' : 'rotate(-58deg)',
              transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect x="0" y="51" width="132" height="6" rx="2" fill="#EFE4CA" />
            <rect x="14" y="51" width="16" height="6" fill="#C93B3B" />
            <rect x="46" y="51" width="16" height="6" fill="#C93B3B" />
            <rect x="78" y="51" width="16" height="6" fill="#C93B3B" />
            <rect x="110" y="51" width="16" height="6" fill="#C93B3B" />
          </g>
        </g>

        {/* Horizontal track ballast & moving sleepers */}
        <rect x="0" y="198" width="1440" height="42" fill="#0B0E0D" />
        <g className={paused ? '' : 'anim-ties'}>
          {Array.from({ length: 50 }).map((_, i) => (
            <rect
              key={i}
              x={i * 32}
              y="202"
              width="14"
              height="9"
              rx="1"
              fill="#2B231B"
              opacity="0.85"
            />
          ))}
        </g>
        {/* Steel rail tops */}
        <rect x="0" y="196" width="1440" height="4" fill="#6F7B74" />
        <rect x="0" y="200" width="1440" height="1.5" fill="#2A332E" />
        <rect x="0" y="211" width="1440" height="3" fill="#46524B" />

        {/* Headlight beam projecting ahead of locomotive */}
        <polygon
          points="906,120 1440,36 1440,198 906,134"
          fill="url(#headlightCone)"
          className="anim-headlight"
        />

        {/* Continuous ambient steam puffs from chimney */}
        <g transform="translate(822, 66)">
          <circle cx="0" cy="0" r="14" fill="#E8E1D3" opacity="0" className="anim-steam" style={{ animationDelay: '0s' }} />
          <circle cx="4" cy="-2" r="18" fill="#DED7C8" opacity="0" className="anim-steam" style={{ animationDelay: '0.95s' }} />
          <circle cx="-3" cy="2" r="12" fill="#EFEAE0" opacity="0" className="anim-steam" style={{ animationDelay: '1.9s' }} />
          <circle cx="2" cy="-1" r="16" fill="#D4CCC0" opacity="0" className="anim-steam" style={{ animationDelay: '2.85s' }} />
        </g>

        {/* Interactive Whistle Burst steam plumes */}
        {whistleBurst > 0 && (
          <g key={whistleBurst} transform="translate(768, 74)">
            <circle cx="0" cy="0" r="14" fill="#FFF3D4" opacity="0" className="anim-steam-burst" />
            <circle cx="12" cy="-8" r="18" fill="#F2EAD9" opacity="0" className="anim-steam-burst" style={{ animationDelay: '0.1s' }} />
            <circle cx="-8" cy="-4" r="12" fill="#FFE7AE" opacity="0" className="anim-steam-burst" style={{ animationDelay: '0.2s' }} />
          </g>
        )}

        {/* TRAIN CONSIST (Passenger Coach + Coal Tender + Steam Locomotive) */}
        <g transform="translate(150, 0)">
          {/* Passenger Carriage 1 */}
          <g transform="translate(0, 88)">
            {/* Roof */}
            <path d="M-8 14 C10 2, 265 2, 282 14 Z" fill="#18221D" stroke="#3A4A42" strokeWidth="1" />
            {/* Body */}
            <rect x="0" y="14" width="274" height="72" rx="3" fill="url(#coachGrad)" stroke="#D9A441" strokeWidth="1.2" />
            {/* Brass pinstripe */}
            <rect x="0" y="54" width="274" height="4" fill="url(#brassBand)" />
            <rect x="0" y="76" width="274" height="5" fill="#111614" />
            {/* Warm lit heritage carriage windows */}
            {[20, 62, 104, 146, 188, 230].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="24" width="28" height="22" rx="2" fill="#F0BE59" opacity="0.82" />
                <rect x={wx} y="24" width="28" height="22" rx="2" fill="none" stroke="#8C6B2E" strokeWidth="1.2" />
                <line x1={wx + 14} y1="24" x2={wx + 14} y2="46" stroke="#1E3027" strokeWidth="1" opacity="0.45" />
              </g>
            ))}
            {/* Nameplate */}
            <text
              x="137"
              y="70"
              textAnchor="middle"
              fill="#E7D4A6"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="8.5"
              letterSpacing="2"
            >
              THE CONTRIBUTION EXPRESS
            </text>
            {/* Carriage Bogies */}
            {[42, 72, 202, 232].map((cx) => (
              <g key={cx} transform={`translate(${cx}, 92)`} className={paused ? '' : 'anim-wheel-slow'}>
                <circle cx="0" cy="0" r="14" fill="#171D1A" stroke="#7A867F" strokeWidth="2.5" />
                <circle cx="0" cy="0" r="6" fill="#2A342F" stroke="#D9A441" strokeWidth="1.2" />
                <line x1="-12" y1="0" x2="12" y2="0" stroke="#4D5A53" strokeWidth="1.5" />
                <line x1="0" y1="-12" x2="0" y2="12" stroke="#4D5A53" strokeWidth="1.5" />
              </g>
            ))}
          </g>

          {/* Flexible corridor coupler */}
          <rect x="274" y="108" width="20" height="50" fill="#121815" />
          <line x1="274" y1="164" x2="294" y2="164" stroke="#D9A441" strokeWidth="3" />

          {/* Coal Tender */}
          <g transform="translate(294, 102)">
            {/* Coal mound */}
            <path d="M12 10 Q48 -6, 86 6 Q116 -2, 146 10 Z" fill="#131615" />
            <rect x="0" y="10" width="156" height="58" rx="2" fill="url(#coachGrad)" stroke="#D9A441" strokeWidth="1.2" />
            <rect x="0" y="42" width="156" height="4" fill="url(#brassBand)" />
            <text
              x="78"
              y="32"
              textAnchor="middle"
              fill="#F2EAD9"
              fontFamily="Fraunces, serif"
              fontSize="14"
              letterSpacing="1"
            >
              357
            </text>
            <text
              x="78"
              y="58"
              textAnchor="middle"
              fill="#ABA393"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="7.5"
              letterSpacing="1.6"
            >
              TRIDIP DAS
            </text>
            {[36, 78, 120].map((cx) => (
              <g key={cx} transform={`translate(${cx}, 78)`} className={paused ? '' : 'anim-wheel-slow'}>
                <circle cx="0" cy="0" r="14" fill="#171D1A" stroke="#7A867F" strokeWidth="2.5" />
                <circle cx="0" cy="0" r="5" fill="#2A342F" stroke="#D9A441" strokeWidth="1.2" />
                <line x1="-12" y1="0" x2="12" y2="0" stroke="#4D5A53" strokeWidth="1.5" />
                <line x1="0" y1="-12" x2="0" y2="12" stroke="#4D5A53" strokeWidth="1.5" />
              </g>
            ))}
          </g>

          {/* Coupler to Engine */}
          <line x1="450" y1="164" x2="468" y2="164" stroke="#D9A441" strokeWidth="3.5" />

          {/* Grand Steam Locomotive */}
          <g transform="translate(468, 52)">
            {/* Cab */}
            <path d="M-6 26 L98 26 L92 34 L-2 34 Z" fill="#1E2723" stroke="#D9A441" strokeWidth="1" />
            <rect x="0" y="34" width="90" height="86" rx="2" fill="url(#boilerGrad)" stroke="#D9A441" strokeWidth="1.3" />
            {/* Cab lit windows */}
            <rect x="14" y="46" width="26" height="28" rx="2" fill="#F0BE59" opacity="0.88" />
            <rect x="48" y="46" width="26" height="28" rx="2" fill="#F0BE59" opacity="0.88" />
            <rect x="14" y="46" width="26" height="28" rx="2" fill="none" stroke="#8C6B2E" strokeWidth="1.4" />
            <rect x="48" y="46" width="26" height="28" rx="2" fill="none" stroke="#8C6B2E" strokeWidth="1.4" />
            {/* Brass cab nameplate */}
            <rect x="18" y="88" width="54" height="18" rx="2" fill="#1A241F" stroke="#D9A441" strokeWidth="1" />
            <text
              x="45"
              y="101"
              textAnchor="middle"
              fill="#F0BE59"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="10.5"
              fontWeight="600"
              letterSpacing="1.2"
            >
              NO. 357
            </text>

            {/* Cylindrical Boiler */}
            <rect x="90" y="46" width="184" height="62" rx="4" fill="url(#boilerGrad)" stroke="#2F5947" strokeWidth="1.2" />
            {/* Smokebox front */}
            <rect x="234" y="44" width="42" height="66" rx="3" fill="#161C19" stroke="#4D5A53" strokeWidth="1.2" />
            <ellipse cx="276" cy="77" rx="6" ry="28" fill="#1F2723" stroke="#D9A441" strokeWidth="1" />
            {/* Brass boiler bands */}
            <rect x="122" y="46" width="5" height="62" fill="url(#brassBand)" />
            <rect x="164" y="46" width="5" height="62" fill="url(#brassBand)" />
            <rect x="206" y="46" width="5" height="62" fill="url(#brassBand)" />
            {/* Brass whistle & steam dome */}
            <path d="M138 46 Q152 24, 166 46 Z" fill="url(#brassBand)" />
            <rect x="112" y="32" width="5" height="14" fill="#D9A441" />
            <rect x="110" y="29" width="9" height="4" rx="1" fill="#F0BE59" />
            {/* Chimney / Smokestack */}
            <path d="M242 44 L246 14 L264 14 L268 44 Z" fill="#1A211E" stroke="#4D5A53" strokeWidth="1.2" />
            <rect x="241" y="10" width="28" height="6" rx="2" fill="url(#brassBand)" />

            {/* Golden headlight housing */}
            <rect x="274" y="62" width="14" height="22" rx="2" fill="#232B27" stroke="#D9A441" strokeWidth="1.2" />
            <ellipse cx="288" cy="73" rx="3.5" ry="7" fill="#FFF3CC" />

            {/* Running board */}
            <rect x="0" y="108" width="284" height="8" fill="#1A221E" stroke="#D9A441" strokeWidth="0.9" />
            {/* Cylinder block */}
            <rect x="218" y="116" width="44" height="24" rx="3" fill="#1A221E" stroke="#4D5A53" strokeWidth="1.4" />
            <rect x="224" y="122" width="32" height="4" fill="#D9A441" opacity="0.7" />
            {/* Cowcatcher */}
            <polygon points="274,116 312,144 274,144" fill="#1F2723" stroke="#D9A441" strokeWidth="1.2" />
            <line x1="282" y1="122" x2="282" y2="144" stroke="#3F4D46" strokeWidth="2" />
            <line x1="291" y1="129" x2="291" y2="144" stroke="#3F4D46" strokeWidth="2" />
            <line x1="300" y1="136" x2="300" y2="144" stroke="#3F4D46" strokeWidth="2" />

            {/* Large Driving Wheels */}
            {[86, 140, 194].map((cx) => (
              <g key={cx} transform={`translate(${cx}, 122)`} className={paused ? '' : 'anim-wheel'}>
                <circle cx="0" cy="0" r="22" fill="#151A17" stroke="#9AA59F" strokeWidth="3.2" />
                <circle cx="0" cy="0" r="18" fill="none" stroke="#D9A441" strokeWidth="1.4" />
                {[0, 45, 90, 135].map((deg) => (
                  <line
                    key={deg}
                    x1="-17"
                    y1="0"
                    x2="17"
                    y2="0"
                    stroke="#3E4B44"
                    strokeWidth="2.2"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="6" fill="#D9A441" />
                <circle cx="0" cy="8" r="3" fill="#EFE4CA" />
              </g>
            ))}

            {/* Coupled Siderod */}
            <g className={paused ? '' : 'anim-siderod'}>
              <rect x="82" y="124" width="154" height="5" rx="2.5" fill="url(#brassBand)" opacity="0.92" />
              <circle cx="86" cy="126.5" r="3" fill="#1A211D" />
              <circle cx="140" cy="126.5" r="3" fill="#1A211D" />
              <circle cx="194" cy="126.5" r="3" fill="#1A211D" />
            </g>

            {/* Front pilot bogie wheel */}
            <g transform="translate(256, 131)" className={paused ? '' : 'anim-wheel'}>
              <circle cx="0" cy="0" r="13" fill="#151A17" stroke="#8C9791" strokeWidth="2.4" />
              <circle cx="0" cy="0" r="4" fill="#D9A441" />
              <line x1="-10" y1="0" x2="10" y2="0" stroke="#3E4B44" strokeWidth="1.6" />
              <line x1="0" y1="-10" x2="0" y2="10" stroke="#3E4B44" strokeWidth="1.6" />
            </g>

            {/* Trailing wheel under cab */}
            <g transform="translate(30, 129)" className={paused ? '' : 'anim-wheel'}>
              <circle cx="0" cy="0" r="15" fill="#151A17" stroke="#8C9791" strokeWidth="2.6" />
              <circle cx="0" cy="0" r="5" fill="#D9A441" />
              <line x1="-12" y1="0" x2="12" y2="0" stroke="#3E4B44" strokeWidth="1.8" />
              <line x1="0" y1="-12" x2="0" y2="12" stroke="#3E4B44" strokeWidth="1.8" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
