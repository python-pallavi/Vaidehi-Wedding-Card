import { useState } from 'react';
import { Sparkles } from 'lucide-react';

export function GoldDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#d4af37]/75" />
      <svg
        width="34"
        height="16"
        viewBox="0 0 34 16"
        fill="none"
        className="text-[#d4af37] shrink-0"
      >
        <path
          d="M17 1L20.5 6.5L26 8L20.5 9.5L17 15L13.5 9.5L8 8L13.5 6.5L17 1Z"
          fill="currentColor"
          fillOpacity="0.9"
        />
        <circle cx="3" cy="8" r="1.5" fill="currentColor" fillOpacity="0.7" />
        <circle cx="31" cy="8" r="1.5" fill="currentColor" fillOpacity="0.7" />
      </svg>
      <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#d4af37]/75" />
    </div>
  );
}

export function CornerFiligree({
  position,
  className = '',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  className?: string;
}) {
  const rotate = {
    tl: 'rotate-0',
    tr: 'rotate-90',
    br: 'rotate-180',
    bl: '-rotate-90',
  }[position];

  const posClass = {
    tl: 'top-3 left-3',
    tr: 'top-3 right-3',
    bl: 'bottom-3 left-3',
    br: 'bottom-3 right-3',
  }[position];

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posClass} ${rotate} text-[#d4af37]/70 ${className}`}
    >
      <path d="M2 2H26M2 2V26" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 6H18M6 6V18" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.75" />
      <path
        d="M2 2C9 2 11 5 11 11C5 11 2 9 2 2Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="0.8"
      />
      <circle cx="29" cy="2" r="1.4" fill="currentColor" />
      <circle cx="2" cy="29" r="1.4" fill="currentColor" />
    </svg>
  );
}

const PETALS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.3 + 3) % 94}%`,
  size: 10 + (i % 4) * 4,
  duration: `${11 + (i % 5) * 2.4}s`,
  delay: `${-(i * 1.3)}s`,
  driftX: `${i % 2 === 0 ? 1 : -1 * (26 + (i % 4) * 14)}px`,
  rot: `${200 + (i % 5) * 65}deg`,
  color:
    i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#fb923c' : '#be185d',
}));

export function PetalField({
  density = 'subtle',
  palette = 'marigold',
}: {
  density?: 'subtle' | 'festive';
  palette?: 'marigold' | 'akshata';
}) {
  const list = density === 'festive' ? PETALS : PETALS.slice(0, 8);
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-[2]"
      aria-hidden="true"
    >
      {list.map((petal) => {
        const bg =
          palette === 'akshata'
            ? petal.id % 3 === 0
              ? '#facc15'
              : petal.id % 3 === 1
                ? '#e11d48'
                : '#fef3c7'
            : petal.color;
        return (
          <span
            key={petal.id}
            className="animate-petal-drift absolute top-0 block rounded-tl-full rounded-br-full opacity-0"
            style={
              {
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size * 0.68}px`,
                background: `radial-gradient(circle at 30% 30%, #fff4cc55, ${bg})`,
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                '--petal-duration': petal.duration,
                '--petal-delay': petal.delay,
                '--petal-drift-x': petal.driftX,
                '--petal-rot': petal.rot,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#3d0c18] via-[#2a0810] to-[#1b050a] text-[#e8cc72] p-6 text-center ${className}`}
      >
        <Sparkles className="w-6 h-6 mb-2 opacity-75" aria-hidden="true" />
        <p className="font-display text-lg tracking-wide">{fallbackTitle ?? alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="eager"
    />
  );
}

export function PeshwaiArchFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative p-2.5 sm:p-3 bg-gradient-to-b from-[#d4af37]/30 via-[#9f7d23]/20 to-[#d4af37]/30 rounded-t-[999px] rounded-b-sm shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] ${className}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-sm border border-[#e8cc72]/60 bg-[#21060c]">
        {children}
      </div>
    </div>
  );
}
