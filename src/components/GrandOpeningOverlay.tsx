import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

type OpeningPhase = 'ready' | 'cutting' | 'parting' | 'done';

const CUT_PETALS = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  left: 14 + ((i * 25.7) % 72),
  delay: (i % 8) * 0.075,
  duration: 2.4 + (i % 5) * 0.32,
  drift: (i % 2 === 0 ? 1 : -1) * (22 + (i % 4) * 18),
  rotate: (i % 2 === 0 ? 1 : -1) * (150 + (i % 5) * 55),
  kind: i % 3 === 0 ? 'rose' : i % 3 === 1 ? 'marigold' : 'mogra',
}));

function OpeningPetal({ kind }: { kind: string }) {
  if (kind === 'rose') {
    return (
      <svg width="20" height="17" viewBox="0 0 24 20" fill="none">
        <path
          d="M12 19.2C3.6 16.5 0.9 10 3.2 4.4C5.1 0.5 9.8 1 12 4C14.2 1 18.9 0.5 20.8 4.4C23.1 10 20.4 16.5 12 19.2Z"
          fill="#be123c"
        />
        <path
          d="M12 17C6.4 14.8 4.8 9.8 6.4 6C7.6 3.5 10.6 3.8 12 5.6C13.4 3.8 16.4 3.5 17.6 6C19.2 9.8 17.6 14.8 12 17Z"
          fill="#fb7185"
          fillOpacity="0.6"
        />
      </svg>
    );
  }
  if (kind === 'marigold') {
    return (
      <svg width="19" height="16" viewBox="0 0 22 18" fill="none">
        <path
          d="M11 17C3.8 15.2 1 9.8 2.6 4.8C3.9 1.6 6.8 3.2 8.4 1.3C9.9 2.8 12.1 2.8 13.6 1.3C15.2 3.2 18.1 1.6 19.4 4.8C21 9.8 18.2 15.2 11 17Z"
          fill="#ea580c"
        />
        <path
          d="M11 14.8C6.5 13.2 5 9.2 6.2 5.8C7.2 3.5 9.4 4.5 11 3C12.6 4.5 14.8 3.5 15.8 5.8C17 9.2 15.5 13.2 11 14.8Z"
          fill="#fbbf24"
          fillOpacity="0.82"
        />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="4.8" r="3.5" fill="#fffdf7" />
      <circle cx="14.9" cy="8.4" r="3.5" fill="#faf3e6" />
      <circle cx="13" cy="14" r="3.5" fill="#fffdf7" />
      <circle cx="7" cy="14" r="3.5" fill="#faf3e6" />
      <circle cx="5.1" cy="8.4" r="3.5" fill="#fffdf7" />
      <circle cx="10" cy="10" r="1.9" fill="#f59e0b" />
    </svg>
  );
}

/** Realistic ornate antique-gold wedding ceremonial scissors */
function CeremonialScissors({ cutting }: { cutting: boolean }) {
  return (
    <svg
      width="92"
      height="62"
      viewBox="0 0 86 58"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_10px_18px_rgba(0,0,0,0.78)]"
    >
      <motion.g
        initial={false}
        animate={{ rotate: cutting ? 2 : -18 }}
        transition={{ duration: 0.34, ease: [0.34, 1.4, 0.64, 1] }}
        style={{ transformOrigin: '38px 29px' }}
      >
        <path
          d="M38 29L82 22C76 26.5 58 29.5 38 30.5Z"
          fill="#f8e8b0"
          stroke="#9c7014"
          strokeWidth="1"
        />
        <line x1="40" y1="29.5" x2="77" y2="23.5" stroke="#fffdf5" strokeWidth="1" strokeOpacity="0.85" />
        <path d="M38 29L18 18" stroke="#d4af37" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="13" cy="15" rx="9" ry="7" stroke="#f3d985" strokeWidth="3.5" fill="none" />
        <ellipse cx="13" cy="15" rx="9" ry="7" stroke="#8d6210" strokeWidth="0.9" fill="none" />
      </motion.g>

      <motion.g
        initial={false}
        animate={{ rotate: cutting ? -2 : 18 }}
        transition={{ duration: 0.34, ease: [0.34, 1.4, 0.64, 1] }}
        style={{ transformOrigin: '38px 29px' }}
      >
        <path
          d="M38 29L82 36C76 31.5 58 28.5 38 27.5Z"
          fill="#e4be55"
          stroke="#8a5f0f"
          strokeWidth="1"
        />
        <path d="M38 29L18 40" stroke="#c39524" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="13" cy="43" rx="9" ry="7" stroke="#e8cc72" strokeWidth="3.5" fill="none" />
        <ellipse cx="13" cy="43" rx="9" ry="7" stroke="#7c540b" strokeWidth="0.9" fill="none" />
      </motion.g>

      <circle cx="38" cy="29" r="4.2" fill="#f8e8b0" stroke="#8a5f0f" strokeWidth="1.2" />
      <circle cx="38" cy="29" r="1.6" fill="#7c122a" />
    </svg>
  );
}

/** Traditional golden floral motif along the silk ribbon */
function RibbonBlossom({ color = '#f59e0b' }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="4.5" r="3" fill={color} />
      <circle cx="15" cy="8.2" r="3" fill={color} />
      <circle cx="13.2" cy="14" r="3" fill={color} />
      <circle cx="6.8" cy="14" r="3" fill={color} />
      <circle cx="5" cy="8.2" r="3" fill={color} />
      <circle cx="10" cy="10" r="2" fill="#fffdf5" />
    </svg>
  );
}

/** Ornate brass rod with traditional Maharashtrian mango-leaf & marigold toran */
function TopToranGarland() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col"
    >
      {/* Carved antique-brass curtain rod */}
      <div className="h-3.5 sm:h-4 w-full border-b-2 border-[#f8e6a0] bg-gradient-to-b from-[#eed078] via-[#a77816] to-[#593805] shadow-[0_6px_22px_rgba(0,0,0,0.75)]" />
      {/* Draped scalloped velvet valance & traditional mango-leaf marigold festoons */}
      <div className="flex w-full justify-between px-1 sm:px-3 -mt-0.5 overflow-hidden">
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center shrink-0">
            <svg
              width="48"
              height="34"
              viewBox="0 0 48 34"
              fill="none"
              className="w-8 h-6 sm:w-12 sm:h-8 drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]"
            >
              {/* Scalloped maroon velvet drape */}
              <path
                d="M0 0H48V6C40 24 8 24 0 6V0Z"
                fill={`url(#valanceGrad-${i})`}
                stroke="#e8cc72"
                strokeWidth="1.2"
              />
              {/* Mango leaf accent */}
              <path
                d="M24 14C28 20 27.5 27 24 31C20.5 27 20 20 24 14Z"
                fill="#1d5f37"
                stroke="#86efac"
                strokeWidth="0.5"
                strokeOpacity="0.45"
              />
              {/* Golden marigold bead */}
              <circle cx="24" cy="18" r="4" fill={i % 2 === 0 ? '#f59e0b' : '#ea580c'} stroke="#fde68a" strokeWidth="0.9" />
              {/* Delicate mogra pearl drop */}
              {i % 2 === 0 && (
                <circle cx="24" cy="26" r="2.2" fill="#fffdf7" />
              )}
              <defs>
                <linearGradient id={`valanceGrad-${i}`} x1="24" y1="0" x2="24" y2="22" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#490817" />
                  <stop offset="1" stopColor="#7c122b" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Graceful woven antique-gold silk side tassel framing outer curtain edges */
function CurtainTassel({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none hidden sm:flex absolute top-[18%] bottom-[16%] z-20 flex-col items-center justify-between ${
        side === 'left' ? 'left-4 md:left-7' : 'right-4 md:right-7'
      }`}
    >
      <div className="w-px flex-1 bg-gradient-to-b from-[#e8cc72]/10 via-[#e8cc72]/50 to-[#e8cc72]/20" />
      <div className="my-2 flex flex-col items-center opacity-80">
        <span className="w-2.5 h-2.5 rounded-full border border-[#f8e6a0] bg-[#b8861c] shadow-md" />
        <span className="w-4 h-5 rounded-b-lg border border-[#f3d985]/85 bg-gradient-to-b from-[#d4af37] to-[#7c5308] -mt-0.5 shadow-md" />
      </div>
      <div className="w-px flex-1 bg-gradient-to-b from-[#e8cc72]/20 via-[#e8cc72]/40 to-[#e8cc72]/10" />
    </div>
  );
}

/** Minimal traditional lotus hairline ornament above the Marathi greeting */
function GreetingCrest() {
  return (
    <svg
      width="84"
      height="26"
      viewBox="0 0 84 26"
      fill="none"
      aria-hidden="true"
      className="mx-auto mb-3 text-[#e8cc72]"
    >
      <path d="M4 13H29" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
      <path d="M55 13H80" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
      <path
        d="M42 3C45.5 9.5 45.5 14.5 42 20C38.5 14.5 38.5 9.5 42 3Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <path
        d="M42 19C36.5 17 33 13 31.5 9C36.5 10 40 13.5 42 19Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M42 19C47.5 17 51 13 52.5 9C47.5 10 44 13.5 42 19Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="42" cy="23.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function GrandOpeningOverlay({
  onStartCelebration,
}: {
  onStartCelebration: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<OpeningPhase>('ready');

  useEffect(() => {
    if (phase === 'ready' || phase === 'cutting') {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
    return undefined;
  }, [phase]);

  const handleCutRibbon = () => {
    if (phase !== 'ready') return;

    // Start background music cleanly on guest's first interaction
    onStartCelebration();

    if (prefersReduced) {
      setPhase('parting');
      window.setTimeout(() => setPhase('done'), 450);
      return;
    }

    setPhase('cutting');
    window.setTimeout(() => {
      setPhase('parting');
    }, 950);
    window.setTimeout(() => {
      setPhase('done');
    }, 2650);
  };

  if (phase === 'done') return null;

  const ribbonCut = phase === 'cutting' || phase === 'parting';
  const curtainsOpen = phase === 'parting';

  return (
    <div
      id="grand-opening"
      role="dialog"
      aria-modal={phase !== 'parting'}
      aria-label="सस्नेह निमंत्रण"
      className={`fixed inset-0 z-50 overflow-hidden ${
        curtainsOpen ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Warm golden spotlight blooming behind the parting curtains */}
      <AnimatePresence>
        {(phase === 'cutting' || phase === 'parting') && !prefersReduced && (
          <motion.div
            key="golden-bloom"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: curtainsOpen ? [0.8, 0] : 0.65 }}
            exit={{ opacity: 0 }}
            transition={{ duration: curtainsOpen ? 1.55 : 0.6, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(252,232,162,0.52) 0%, rgba(212,175,55,0.18) 40%, rgba(27,5,10,0) 74%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Left Grand Velvet Silk Curtain */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ x: curtainsOpen ? '-104%' : '0%' }}
        transition={{ duration: prefersReduced ? 0.35 : 1.55, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 left-0 w-1/2 z-10 border-r border-[#e8cc72]/40 shadow-[12px_0_46px_rgba(0,0,0,0.8)] will-change-transform"
        style={{
          background:
            'repeating-linear-gradient(90deg, #28040d 0px, #590d1f 36px, #1e0309 72px, #470a19 108px)',
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_48%,rgba(232,204,114,0.08),transparent_58%)]" />
        <div className="absolute inset-y-0 right-1.5 w-1 border-x border-[#f6e08e]/22 bg-[#d4af37]/12" />
        {/* Woven antique-gold Paithani bottom zari border */}
        <div className="absolute inset-x-0 bottom-0 h-11 sm:h-12 border-t-2 border-[#e8cc72]/85 bg-gradient-to-t from-[#533505] via-[#9c7014]/75 to-[#2b060e]/35">
          <div className="absolute inset-x-0 top-1.5 h-px bg-[#fae8a4]/55" />
          <div className="absolute inset-x-0 bottom-2.5 h-px bg-[#fae8a4]/40" />
        </div>
        <CurtainTassel side="left" />
      </motion.div>

      {/* Right Grand Velvet Silk Curtain */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ x: curtainsOpen ? '104%' : '0%' }}
        transition={{ duration: prefersReduced ? 0.35 : 1.55, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 right-0 w-1/2 z-10 border-l border-[#e8cc72]/40 shadow-[-12px_0_46px_rgba(0,0,0,0.8)] will-change-transform"
        style={{
          background:
            'repeating-linear-gradient(90deg, #470a19 0px, #1e0309 36px, #590d1f 72px, #28040d 108px)',
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_48%,rgba(232,204,114,0.08),transparent_58%)]" />
        <div className="absolute inset-y-0 left-1.5 w-1 border-x border-[#f6e08e]/22 bg-[#d4af37]/12" />
        <div className="absolute inset-x-0 bottom-0 h-11 sm:h-12 border-t-2 border-[#e8cc72]/85 bg-gradient-to-t from-[#533505] via-[#9c7014]/75 to-[#2b060e]/35">
          <div className="absolute inset-x-0 top-1.5 h-px bg-[#fae8a4]/55" />
          <div className="absolute inset-x-0 bottom-2.5 h-px bg-[#fae8a4]/40" />
        </div>
        <CurtainTassel side="right" />
      </motion.div>

      {/* Top Ornate Brass Rod & Mango-Leaf Marigold Toran */}
      <motion.div
        initial={false}
        animate={{ y: curtainsOpen ? '-120%' : '0%', opacity: curtainsOpen ? 0 : 1 }}
        transition={{ duration: prefersReduced ? 0.3 : 1.15, ease: 'easeInOut' }}
        className="absolute inset-x-0 top-0 z-30"
      >
        <TopToranGarland />
      </motion.div>

      {/* Soft Luminous Traditional Rangoli Halo centered behind the Ribbon */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: curtainsOpen ? 0 : 0.28, scale: curtainsOpen ? 1.14 : 1 }}
        transition={{ duration: 0.9 }}
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <svg
          width="480"
          height="480"
          viewBox="0 0 240 240"
          fill="none"
          className="w-[300px] h-[300px] sm:w-[460px] sm:h-[460px] text-[#e8cc72]"
        >
          <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 5" />
          <circle cx="120" cy="120" r="90" stroke="currentColor" strokeWidth="0.7" />
          {Array.from({ length: 16 }).map((_, i) => (
            <path
              key={i}
              d="M120 28C131 54 131 74 120 92C109 74 109 54 120 28Z"
              stroke="currentColor"
              strokeWidth="0.65"
              fill="currentColor"
              fillOpacity="0.06"
              transform={`rotate(${i * 22.5} 120 120)`}
            />
          ))}
        </svg>
      </motion.div>

      {/* ONLY the graceful, prominent Marathi greeting: ॥ सस्नेह निमंत्रण ॥ */}
      <motion.div
        initial={false}
        animate={{ opacity: curtainsOpen ? 0 : 1, y: curtainsOpen ? -24 : 0 }}
        transition={{ duration: 0.7 }}
        className="pointer-events-none absolute inset-x-0 top-[23%] sm:top-[25%] z-30 flex flex-col items-center text-center px-6"
      >
        <div
          className="px-10 sm:px-16 py-6 sm:py-7 rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(30,4,10,0.92) 0%, rgba(30,4,10,0.72) 60%, rgba(30,4,10,0) 100%)',
          }}
        >
          <GreetingCrest />
          <h1 className="font-marathi gold-foil-text text-[clamp(1.9rem,4.4vw,3.1rem)] font-semibold tracking-[0.04em] leading-snug drop-shadow-[0_6px_18px_rgba(0,0,0,0.9)]">
            ॥ सस्नेह निमंत्रण ॥
          </h1>
        </div>
      </motion.div>

      {/* Minimal Ceremonial Silk Ribbon & Intuitive Antique-Gold Scissors */}
      <div className="absolute inset-x-0 top-[53%] -translate-y-1/2 z-30 flex items-center">
        {/* LEFT Ribbon Half */}
        <motion.button
          type="button"
          onClick={handleCutRibbon}
          aria-label="सस्नेह निमंत्रण — उघडण्यासाठी फीत कापा"
          initial={false}
          animate={
            ribbonCut
              ? { x: '-102%', rotate: -7, opacity: curtainsOpen ? 0 : 1 }
              : { x: '0%', rotate: 0, opacity: 1 }
          }
          transition={{ duration: prefersReduced ? 0 : 0.95, ease: [0.36, 0, 0.66, 1] }}
          className="relative flex-1 h-12 sm:h-14 border-y-2 border-[#f6e08e] bg-gradient-to-r from-[#5a0b1d] via-[#991432] to-[#7c0f28] shadow-[0_14px_34px_rgba(0,0,0,0.7)] flex items-center justify-around px-4 sm:px-10 cursor-pointer overflow-hidden will-change-transform origin-left"
        >
          <span className="hidden sm:inline-flex"><RibbonBlossom color="#fbbf24" /></span>
          <RibbonBlossom color="#fffdf7" />
          <span className="w-10 h-px bg-[#f3d985]/55 hidden md:block" />
          <RibbonBlossom color="#fbbf24" />
        </motion.button>

        {/* RIGHT Ribbon Half */}
        <motion.button
          type="button"
          onClick={handleCutRibbon}
          aria-label="सस्नेह निमंत्रण — उघडण्यासाठी फीत कापा"
          initial={false}
          animate={
            ribbonCut
              ? { x: '102%', rotate: 7, opacity: curtainsOpen ? 0 : 1 }
              : { x: '0%', rotate: 0, opacity: 1 }
          }
          transition={{ duration: prefersReduced ? 0 : 0.95, ease: [0.36, 0, 0.66, 1] }}
          className="relative flex-1 h-12 sm:h-14 border-y-2 border-[#f6e08e] bg-gradient-to-l from-[#5a0b1d] via-[#991432] to-[#7c0f28] shadow-[0_14px_34px_rgba(0,0,0,0.7)] flex items-center justify-around px-4 sm:px-10 cursor-pointer overflow-hidden will-change-transform origin-right"
        >
          <RibbonBlossom color="#fbbf24" />
          <span className="w-10 h-px bg-[#f3d985]/55 hidden md:block" />
          <RibbonBlossom color="#fffdf7" />
          <span className="hidden sm:inline-flex"><RibbonBlossom color="#fbbf24" /></span>
        </motion.button>

        {/* Central Golden Rosette & Interactive Scissors */}
        <motion.div
          initial={false}
          animate={
            ribbonCut
              ? { scale: 0.72, y: 24, opacity: 0 }
              : { scale: 1, y: 0, opacity: 1 }
          }
          transition={{ duration: 0.45, delay: ribbonCut ? 0.34 : 0 }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
        >
          <button
            type="button"
            onClick={handleCutRibbon}
            aria-label="Cut ribbon to open invitation"
            className="group relative flex items-center justify-center w-22 h-22 sm:w-26 sm:h-26 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fff0b3]"
          >
            {/* Gentle shimmering aura ring signaling interactivity without text */}
            <motion.span
              aria-hidden="true"
              animate={
                phase === 'ready' && !prefersReduced
                  ? { scale: [1, 1.15, 1], opacity: [0.4, 0.85, 0.4] }
                  : { scale: 1, opacity: 0 }
              }
              transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border border-[#f8e6a0]/75 shadow-[0_0_32px_rgba(248,230,160,0.55)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-full border-2 border-[#f6e08e] bg-gradient-to-br from-[#9e1435] via-[#6c0e24] to-[#430715] shadow-[0_12px_32px_rgba(0,0,0,0.85),0_0_24px_rgba(232,204,114,0.35)]"
            />
            <span className="pointer-events-none relative z-10 scale-[0.82] sm:scale-[0.9] -translate-x-0.5 transition-transform duration-300 group-hover:scale-[0.96]">
              <CeremonialScissors cutting={phase === 'cutting'} />
            </span>
          </button>
        </motion.div>
      </div>

      {/* Celebratory Flower-Petal Shower Bursting When Ribbon Is Cut */}
      <AnimatePresence>
        {(phase === 'cutting' || phase === 'parting') && !prefersReduced && (
          <div
            key="ribbon-petal-burst"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
          >
            {CUT_PETALS.map((p) => (
              <motion.div
                key={p.id}
                initial={{ y: '48vh', x: 0, rotate: 0, opacity: 1, scale: 0.72 }}
                animate={{
                  y: '104vh',
                  x: p.drift * 1.4,
                  rotate: p.rotate,
                  opacity: [1, 0.95, 0],
                  scale: 1,
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: [0.22, 0.61, 0.36, 1],
                }}
                style={{ left: `${p.left}%` }}
                className="absolute top-0 will-change-transform"
              >
                <OpeningPetal kind={p.kind} />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
