import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { JOURNEY_STATIONS } from '../config/profile';
import { railwaySound } from '../utils/railwaySound';

export function JourneyRouteMap() {
  const [selectedId, setSelectedId] = useState<string>('fullstack-junction');
  const selectedIndex = JOURNEY_STATIONS.findIndex((s) => s.id === selectedId);
  const selected = JOURNEY_STATIONS[selectedIndex] ?? JOURNEY_STATIONS[0];

  // Build smooth SVG cubic path across the 7 stations
  const routePath = JOURNEY_STATIONS.reduce((acc, st, i) => {
    if (i === 0) return `M ${st.x} ${st.y}`;
    const prev = JOURNEY_STATIONS[i - 1];
    const cx = (prev.x + st.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${st.y}, ${st.x} ${st.y}`;
  }, '');

  const completedPath = JOURNEY_STATIONS.slice(0, selectedIndex + 1).reduce((acc, st, i) => {
    if (i === 0) return `M ${st.x} ${st.y}`;
    const prev = JOURNEY_STATIONS[i - 1];
    const cx = (prev.x + st.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${st.y}, ${st.x} ${st.y}`;
  }, '');

  return (
    <section
      id="journey"
      className="relative py-20 sm:py-28 bg-[#0E1311] border-b border-[#F2EAD9]/10 overflow-hidden"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="max-w-2xl pb-10">
          <p className="font-mono text-xs tracking-[0.14em] text-[#D9A441]">
            02. Network Schematic
          </p>
          <h2
            className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#F2EAD9]"
            style={{ textWrap: 'balance' }}
          >
            The Coding Journey
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#ABA393] leading-relaxed">
            An interactive railway route chart tracking every major milestone from first curiosity to Software Engineer. Select any station along the line to inspect its stop notes.
          </p>
        </div>

        {/* Railway Route Map Canvas */}
        <div className="relative border border-[#F2EAD9]/14 bg-[#0B0F0D] rounded-sm p-4 sm:p-6 overflow-x-auto track-scroll">
          <div className="min-w-[820px]">
            <svg viewBox="0 0 1000 340" className="w-full h-auto block" role="img" aria-label="Railway route map showing coding milestones">
              <defs>
                <linearGradient id="activeRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2B8E66" />
                  <stop offset="60%" stopColor="#3FB584" />
                  <stop offset="100%" stopColor="#F0BE59" />
                </linearGradient>
              </defs>

              {/* Subtle topographic grid & contour lines */}
              {[60, 120, 180, 240, 300].map((y) => (
                <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke="#F2EAD9" strokeOpacity="0.04" />
              ))}
              {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="340" stroke="#F2EAD9" strokeOpacity="0.04" />
              ))}
              <path
                d="M-20 80 Q240 160, 480 60 T1020 110"
                fill="none"
                stroke="#1E4335"
                strokeWidth="1"
                strokeOpacity="0.35"
              />
              <path
                d="M-20 280 Q280 200, 540 290 T1020 245"
                fill="none"
                stroke="#1E4335"
                strokeWidth="1"
                strokeOpacity="0.35"
              />

              {/* Secondary decorative siding branch line */}
              <path
                d="M225 120 C 310 120, 320 62, 420 62 L 620 62"
                fill="none"
                stroke="#2D3933"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
              <text
                x="520"
                y="54"
                textAnchor="middle"
                fill="#626D67"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="8.5"
                letterSpacing="1.6"
              >
                CONTINUOUS LEARNING LOOP
              </text>

              {/* Full base rail track */}
              <path
                d={routePath}
                fill="none"
                stroke="#29342E"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d={routePath}
                fill="none"
                stroke="#43534B"
                strokeWidth="1.5"
                strokeDasharray="3 9"
                strokeLinecap="round"
              />

              {/* Illuminated traversed route */}
              <motion.path
                key={selectedId}
                d={completedPath}
                fill="none"
                stroke="url(#activeRouteGrad)"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Station Nodes */}
              {JOURNEY_STATIONS.map((st, idx) => {
                const isSelected = st.id === selected.id;
                const isReached = idx <= selectedIndex;
                const isCurrent = st.status === 'current';
                const labelY = st.labelPos === 'top' ? st.y - 28 : st.y + 30;
                const subY = st.labelPos === 'top' ? st.y - 44 : st.y + 46;

                return (
                  <g
                    key={st.id}
                    onClick={() => {
                      setSelectedId(st.id);
                      railwaySound.playTicketPunch();
                    }}
                    className="cursor-pointer"
                    data-station-node="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`${st.number}: ${st.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(st.id);
                        railwaySound.playTicketPunch();
                      }
                    }}
                  >
                    {/* Active halo */}
                    {(isSelected || isCurrent) && (
                      <circle
                        cx={st.x}
                        cy={st.y}
                        r={isSelected ? 22 : 16}
                        fill={isSelected ? '#F0BE59' : '#3FB584'}
                        opacity={isSelected ? 0.2 : 0.14}
                      />
                    )}

                    {/* Outer junction ring */}
                    <circle
                      cx={st.x}
                      cy={st.y}
                      r={isSelected ? 12 : 9.5}
                      fill="#0B0F0D"
                      stroke={
                        isSelected
                          ? '#F0BE59'
                          : isReached
                          ? '#3FB584'
                          : '#4C5A53'
                      }
                      strokeWidth={isSelected ? 3 : 2.2}
                    />
                    <circle
                      cx={st.x}
                      cy={st.y}
                      r={isSelected ? 4.5 : 3.2}
                      fill={
                        isSelected
                          ? '#FFE39C'
                          : isReached
                          ? '#3FB584'
                          : '#4C5A53'
                      }
                    />

                    {/* Elevation/KM marker */}
                    <text
                      x={st.x}
                      y={subY}
                      textAnchor="middle"
                      fill={isSelected ? '#D9A441' : '#7D786E'}
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="9.5"
                      letterSpacing="1"
                    >
                      {st.code} · {st.elevation}
                    </text>

                    {/* Station Name */}
                    <text
                      x={st.x}
                      y={labelY}
                      textAnchor="middle"
                      fill={isSelected ? '#F2EAD9' : isReached ? '#CFC8BA' : '#8A857B'}
                      fontFamily="Fraunces, serif"
                      fontSize={isSelected ? '14' : '12.5'}
                      fontWeight={isSelected ? '600' : '500'}
                    >
                      {st.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Station Detail Dossier */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#F2EAD9]/12 items-start"
          >
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-[#D9A441] tabular-nums">
                {selected.number} · {selected.code} · {selected.elevation}
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#F2EAD9]">
                {selected.title}
              </h3>
              <p className="mt-1 text-sm text-[#3FB584] font-medium">
                {selected.subtitle}
              </p>
            </div>

            <div className="lg:col-span-7">
              <p className="text-sm sm:text-base text-[#CFC8BA] leading-relaxed">
                {selected.description}
              </p>
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#F2EAD9]/10">
                {selected.highlights.map((item, idx) => (
                  <li key={item} className="text-xs sm:text-sm text-[#EFE4CA]">
                    <span className="font-mono text-[11px] text-[#D9A441] block mb-1 tabular-nums">
                      0{idx + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Station quick buttons for mobile ergonomics */}
        <div className="mt-6 flex flex-wrap gap-2">
          {JOURNEY_STATIONS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setSelectedId(st.id);
                railwaySound.playTicketPunch();
              }}
              className={`px-3 py-1.5 font-mono text-[11px] rounded-sm transition-colors whitespace-nowrap shrink-0 border ${
                st.id === selected.id
                  ? 'bg-[#D9A441] text-[#0B0D0C] border-[#D9A441] font-semibold'
                  : 'bg-[#121815] text-[#ABA393] border-[#F2EAD9]/12 hover:text-[#F2EAD9]'
              }`}
            >
              {st.code}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
