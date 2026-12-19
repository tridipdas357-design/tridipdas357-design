import type { SignalAspect } from '../types/github';
import { SIGNAL_META } from '../config/profile';
import { railwaySound } from '../utils/railwaySound';

interface RailwaySignalsProps {
  signal: SignalAspect;
  onChangeSignal: (next: SignalAspect) => void;
  statusNote: string;
  onChangeStatusNote: (note: string) => void;
}

const ASPECTS: SignalAspect[] = ['green', 'yellow', 'red'];

export function RailwaySignals({
  signal,
  onChangeSignal,
  statusNote,
  onChangeStatusNote,
}: RailwaySignalsProps) {
  const active = SIGNAL_META[signal];

  const selectAspect = (aspect: SignalAspect) => {
    onChangeSignal(aspect);
    railwaySound.playRelayClick();
  };

  return (
    <section
      id="signals"
      className="relative py-20 sm:py-28 bg-[#0B0D0C] border-b border-[#F2EAD9]/10"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left copy + interactive controls */}
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.14em] text-[#D9A441]">
              05. Live Dispatch Signal
            </p>
            <h2
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#F2EAD9]"
              style={{ textWrap: 'balance' }}
            >
              Railway Signals
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#ABA393] leading-relaxed">
              Toggle the dispatch signal to reflect current engineering momentum. Changes update the Departure Station status live and persist in your browser; defaults live in <code className="font-mono text-xs text-[#F2EAD9]">src/config/profile.ts</code>.
            </p>

            {/* Three signal selector rows */}
            <div className="mt-8 space-y-3" role="radiogroup" aria-label="Current coding status signal">
              {ASPECTS.map((aspect) => {
                const meta = SIGNAL_META[aspect];
                const isActive = aspect === signal;
                return (
                  <button
                    key={aspect}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => selectAspect(aspect)}
                    className={`w-full text-left flex items-start gap-4 p-4 rounded-sm border transition-colors ${
                      isActive
                        ? 'bg-[#141C18] border-[#F2EAD9]/30'
                        : 'bg-[#0E1311] border-[#F2EAD9]/10 hover:border-[#F2EAD9]/20'
                    }`}
                  >
                    <span
                      className="mt-1 w-4 h-4 rounded-full shrink-0 transition-all"
                      style={{
                        backgroundColor: isActive ? meta.color : '#222A26',
                        boxShadow: isActive ? `0 0 14px ${meta.glow}` : 'none',
                      }}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-display text-lg font-semibold text-[#F2EAD9]">
                        {meta.label}: {meta.headline}
                      </p>
                      <p className="mt-0.5 text-xs sm:text-sm text-[#ABA393]">
                        {meta.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick editable dispatch note */}
            <div className="mt-6">
              <label
                htmlFor="dispatch-note"
                className="block font-mono text-xs text-[#ABA393] mb-2"
              >
                Station Dispatch Note
              </label>
              <input
                id="dispatch-note"
                type="text"
                value={statusNote}
                onChange={(e) => onChangeStatusNote(e.target.value)}
                maxLength={140}
                placeholder="Write what you're currently building or learning…"
                className="w-full px-4 py-2.5 text-sm bg-[#121715] border border-[#F2EAD9]/15 focus:border-[#D9A441] focus:outline-none rounded-sm text-[#F2EAD9] placeholder:text-[#7E7A70]"
              />
            </div>
          </div>

          {/* Right: Cast-iron 3-aspect vertical railway gantry signal */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative flex flex-col items-center">
              {/* Cast-iron housing */}
              <div className="w-32 bg-[#141816] border-2 border-[#333E38] rounded-[42px] py-6 px-5 flex flex-col items-center gap-6 shadow-2xl">
                {(['red', 'yellow', 'green'] as SignalAspect[]).map((aspect) => {
                  const meta = SIGNAL_META[aspect];
                  const lit = signal === aspect;
                  return (
                    <button
                      key={aspect}
                      type="button"
                      onClick={() => selectAspect(aspect)}
                      aria-label={`Set signal to ${meta.label}: ${meta.headline}`}
                      className="relative w-16 h-16 rounded-full border-4 border-[#0A0C0B] flex items-center justify-center transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2EAD9]"
                      style={{
                        backgroundColor: lit ? meta.color : aspect === 'red' ? '#241414' : aspect === 'yellow' ? '#241F12' : '#11221A',
                        boxShadow: lit ? `0 0 32px ${meta.glow}, inset 0 2px 6px rgba(255,255,255,0.4)` : 'inset 0 4px 10px rgba(0,0,0,0.65)',
                      }}
                    >
                      {/* Glass Fresnel ribs */}
                      <span
                        className="absolute inset-1 rounded-full border border-white/15 pointer-events-none"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Steel mounting mast */}
              <div className="w-6 h-14 bg-[#1E2521] border-x border-[#35403A]" />
              <div className="w-28 h-3 bg-[#262F2A] rounded-t-xs" />
            </div>

            <div className="mt-5 text-center max-w-xs">
              <p
                className="font-mono text-xs tracking-[0.14em] font-semibold"
                style={{ color: active.color }}
              >
                {active.label.toUpperCase()} · {active.statusText}
              </p>
              <p className="mt-2 text-xs text-[#ABA393] leading-relaxed">
                {statusNote || active.desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
