import { useEffect, useState } from 'react';

export function RailwayCursor() {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [mode, setMode] = useState<'default' | 'interactive' | 'station'>('default');

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || prefersReduced) return;

    document.documentElement.classList.add('has-rail-cursor');

    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-station-node="true"]')) {
        setMode('station');
      } else if (target.closest('a, button, input, select, textarea, [role="button"]')) {
        setMode('interactive');
      } else {
        setMode('default');
      }
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('has-rail-cursor');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  if (!visible) return null;

  const ringColor =
    mode === 'station' ? '#F0BE59' : mode === 'interactive' ? '#3FB584' : 'rgba(242, 234, 217, 0.55)';
  const size = mode === 'station' ? 32 : mode === 'interactive' ? 26 : 18;

  return (
    <div
      className="fixed top-0 left-0 pointer-events-none z-[100] hidden lg:block transition-transform duration-75"
      style={{
        transform: `translate3d(${pos.x - size / 2}px, ${pos.y - size / 2}px, 0)`,
      }}
      aria-hidden="true"
    >
      <div
        className="rounded-full flex items-center justify-center transition-all duration-150"
        style={{
          width: size,
          height: size,
          border: `1.5px solid ${ringColor}`,
          boxShadow: mode !== 'default' ? `0 0 12px ${ringColor}` : 'none',
        }}
      >
        <div
          className="rounded-full transition-colors duration-150"
          style={{
            width: 4,
            height: 4,
            backgroundColor: mode === 'default' ? '#D9A441' : ringColor,
          }}
        />
      </div>
    </div>
  );
}
