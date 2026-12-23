import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface BlessingCeremonyOverlayProps {
  active: boolean;
  runKey: number;
  onComplete: () => void;
}

const FLOWER_SHOWER = Array.from({ length: 50 }, (_, i) => ({
  id: i,
  left: ((i * 21.7) % 96) + 2,
  delay: (i % 15) * 0.22,
  duration: 3.3 + (i % 6) * 0.42,
  drift: (i % 2 === 0 ? 1 : -1) * (28 + (i % 5) * 16),
  rotate: (i % 2 === 0 ? 1 : -1) * (210 + (i % 4) * 90),
  scale: 0.78 + (i % 4) * 0.18,
  kind: i % 4 === 0 ? 'rose-crimson' : i % 4 === 1 ? 'marigold' : i % 4 === 2 ? 'rose-pink' : 'mogra',
}));

function FlowerPetal({ kind }: { kind: string }) {
  if (kind === 'rose-crimson') {
    return (
      <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
        <path
          d="M12 19.2C3.6 16.5 0.9 10 3.2 4.4C5.1 0.5 9.8 1 12 4C14.2 1 18.9 0.5 20.8 4.4C23.1 10 20.4 16.5 12 19.2Z"
          fill="#be123c"
        />
        <path
          d="M12 17C6.4 14.8 4.8 9.8 6.4 6C7.6 3.5 10.6 3.8 12 5.6C13.4 3.8 16.4 3.5 17.6 6C19.2 9.8 17.6 14.8 12 17Z"
          fill="#e11d48"
          fillOpacity="0.65"
        />
      </svg>
    );
  }
  if (kind === 'rose-pink') {
    return (
      <svg width="22" height="19" viewBox="0 0 22 19" fill="none">
        <path
          d="M11 18C3.2 15.6 0.8 9.6 2.9 4.2C4.7 0.5 9 1.1 11 3.8C13 1.1 17.3 0.5 19.1 4.2C21.2 9.6 18.8 15.6 11 18Z"
          fill="#db2777"
        />
        <path
          d="M11 15.6C6.2 13.8 4.8 9.2 6.2 5.8C7.2 3.6 9.8 3.8 11 5.4C12.2 3.8 14.8 3.6 15.8 5.8C17.2 9.2 15.8 13.8 11 15.6Z"
          fill="#fda4af"
          fillOpacity="0.7"
        />
      </svg>
    );
  }
  if (kind === 'marigold') {
    return (
      <svg width="22" height="18" viewBox="0 0 22 18" fill="none">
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
  // Mogra jasmine blossom
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="4.8" r="3.6" fill="#fffdf7" />
      <circle cx="14.9" cy="8.4" r="3.6" fill="#faf3e6" />
      <circle cx="13" cy="14" r="3.6" fill="#fffdf7" />
      <circle cx="7" cy="14" r="3.6" fill="#faf3e6" />
      <circle cx="5.1" cy="8.4" r="3.6" fill="#fffdf7" />
      <circle cx="10" cy="10" r="2" fill="#f59e0b" />
    </svg>
  );
}

/** Graceful illustrated Maharashtrian Bride (side profile facing right, Nauvari Paithani) */
function IllustratedBride() {
  return (
    <svg
      width="160"
      height="240"
      viewBox="0 0 160 240"
      fill="none"
      aria-label="Illustrated Maharashtrian bride in traditional Paithani saree"
      className="w-28 h-44 sm:w-40 sm:h-60 drop-shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
    >
      {/* Hair bun + white mogra gajra */}
      <circle cx="52" cy="56" r="14" fill="#1f1014" />
      <path d="M40 50C42 40 54 38 60 44" stroke="#fffdf7" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="1 5" />
      {/* Stylized graceful head silhouette */}
      <ellipse cx="72" cy="52" rx="16" ry="19" fill="#e8b896" />
      <path d="M55 46C56 30 76 26 84 39C74 37 64 42 58 55Z" fill="#1f1014" />
      {/* Delicate profile crescent chandrakor bindi + gold nath */}
      <circle cx="83" cy="46" r="1.4" fill="#be123c" />
      <circle cx="86" cy="56" r="3" stroke="#e8cc72" strokeWidth="1.2" fill="none" />
      <circle cx="88" cy="56" r="0.8" fill="#fffdf7" />
      {/* Graceful earring */}
      <circle cx="65" cy="60" r="2.2" fill="#e8cc72" />
      {/* Neck & gold mangalsutra */}
      <rect x="66" y="69" width="12" height="12" rx="4" fill="#e8b896" />
      <path d="M62 82C72 95 82 95 88 82" stroke="#1f1014" strokeWidth="1.6" fill="none" />
      <path d="M63 83C72 98 81 98 87 83" stroke="#e8cc72" strokeWidth="2.2" fill="none" />
      <circle cx="75" cy="96" r="2.8" fill="#d4af37" />
      {/* Nauvari Paithani saree torso & pallu */}
      <path
        d="M52 84C56 76 86 76 92 88L108 192C90 202 52 204 30 194L42 120Z"
        fill="url(#brideSaree)"
      />
      {/* Antique gold zari border & pallu drape */}
      <path
        d="M44 92C60 112 76 130 98 158L90 166C68 138 54 120 38 98Z"
        fill="url(#goldZari)"
        opacity="0.9"
      />
      <path
        d="M30 186C52 196 86 194 108 184L110 198C86 208 50 208 28 198Z"
        fill="url(#goldZari)"
      />
      {/* Extended graceful right arm & green bangles (hirva chuda) */}
      <path
        d="M84 96C106 108 124 120 144 122"
        stroke="#e8b896"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      <path d="M131 116L134 126" stroke="#15803d" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M126 115L129 125" stroke="#e8cc72" strokeWidth="2.2" strokeLinecap="round" />
      {/* Small garland held near sleeve */}
      <path
        d="M82 92C92 106 96 118 90 128"
        stroke="#fffdf7"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1 5"
      />
      <path d="M84 94C93 107 97 117 91 127" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="2 7" />
      {/* Feet in golden anklets peeking beneath zari border */}
      <ellipse cx="62" cy="206" rx="9" ry="4" fill="#d9a07b" />
      <ellipse cx="82" cy="206" rx="9" ry="4" fill="#d9a07b" />
      <defs>
        <linearGradient id="brideSaree" x1="32" y1="80" x2="108" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#be123c" />
          <stop offset="0.55" stopColor="#9d174d" />
          <stop offset="1" stopColor="#6b0f2a" />
        </linearGradient>
        <linearGradient id="goldZari" x1="30" y1="100" x2="110" y2="195" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f3d985" />
          <stop offset="0.5" stopColor="#d4af37" />
          <stop offset="1" stopColor="#b08724" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Graceful illustrated Maharashtrian Groom (side profile facing left, cream sherwani + orange Pheta) */
function IllustratedGroom() {
  return (
    <svg
      width="160"
      height="240"
      viewBox="0 0 160 240"
      fill="none"
      aria-label="Illustrated Maharashtrian groom in traditional cream attire and pheta"
      className="w-28 h-44 sm:w-40 sm:h-60 drop-shadow-[0_14px_30px_rgba(0,0,0,0.65)]"
    >
      {/* Stylized head silhouette facing left */}
      <ellipse cx="86" cy="52" rx="16" ry="19" fill="#d9a784" />
      {/* Subtle beard/hairline */}
      <path d="M98 44C102 52 100 66 86 70C90 66 94 60 95 52Z" fill="#231410" opacity="0.7" />
      {/* Royal orange-gold Peshwai Pheta turban */}
      <path
        d="M66 44C66 26 98 22 110 38C112 46 104 50 96 50C86 44 74 44 66 44Z"
        fill="url(#phetaOrange)"
      />
      <path d="M70 37C84 32 98 34 106 42" stroke="#f3d985" strokeWidth="2.2" strokeLinecap="round" />
      {/* Mundavalya pearl headband */}
      <path d="M68 44C76 44 88 45 96 48" stroke="#fffdf7" strokeWidth="2.4" strokeDasharray="1 3.2" />
      <path d="M70 46L68 62" stroke="#fffdf7" strokeWidth="2" strokeDasharray="1 3" />
      {/* Pheta brooch (Turra) */}
      <circle cx="80" cy="34" r="3" fill="#e8cc72" />
      <path d="M80 31L80 21" stroke="#f3d985" strokeWidth="2" strokeLinecap="round" />
      {/* Neck */}
      <rect x="80" y="69" width="12" height="12" rx="4" fill="#d9a784" />
      {/* Cream traditional kurta/sherwani */}
      <path
        d="M64 88C70 76 104 76 112 90L122 174C100 180 72 180 56 172Z"
        fill="url(#creamKurta)"
      />
      {/* Traditional ivory dhoti/churidar beneath */}
      <path d="M64 172L114 172L112 206L68 206Z" fill="#f5ead4" />
      {/* Antique gold zari uparne stole draped over shoulder */}
      <path
        d="M78 82C86 108 98 134 114 166L104 170C88 138 78 112 70 86Z"
        fill="url(#goldZariGroom)"
      />
      {/* Golden kanthi pearl necklace */}
      <path d="M72 82C82 96 92 96 100 84" stroke="#e8cc72" strokeWidth="2" fill="none" />
      {/* Garland on groom */}
      <path
        d="M74 88C68 104 68 118 76 128"
        stroke="#fffdf7"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="1 5"
      />
      {/* Extended left arm reaching toward the bride */}
      <path
        d="M72 96C50 108 34 120 14 122"
        stroke="#f5ead4"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="14" cy="122" r="5" fill="#d9a784" />
      {/* Traditional mojaris */}
      <ellipse cx="74" cy="208" rx="10" ry="4" fill="#7c2d12" />
      <ellipse cx="98" cy="208" rx="10" ry="4" fill="#7c2d12" />
      <defs>
        <linearGradient id="phetaOrange" x1="66" y1="24" x2="112" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fb923c" />
          <stop offset="0.6" stopColor="#ea580c" />
          <stop offset="1" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id="creamKurta" x1="56" y1="80" x2="120" y2="178" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fffdf7" />
          <stop offset="1" stopColor="#e8dac0" />
        </linearGradient>
        <linearGradient id="goldZariGroom" x1="70" y1="84" x2="114" y2="168" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f3d985" />
          <stop offset="0.5" stopColor="#d4af37" />
          <stop offset="1" stopColor="#b08724" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BlessingCeremonyOverlay({
  active,
  runKey,
  onComplete,
}: BlessingCeremonyOverlayProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const finishMs = prefersReduced ? 1800 : 5400;
    const timer = window.setTimeout(onComplete, finishMs);
    return () => window.clearTimeout(timer);
  }, [active, runKey, prefersReduced, onComplete]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={runKey}
          role="dialog"
          aria-live="polite"
          aria-label="Flower blessings celebration"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-center overflow-hidden bg-[#1a0409]/82"
        >
          {/* Full-screen realistic flower petal shower */}
          {!prefersReduced && (
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
              {FLOWER_SHOWER.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ y: -36, x: 0, rotate: 0, opacity: 0.95 }}
                  animate={{
                    y: '108vh',
                    x: p.drift,
                    rotate: p.rotate,
                    opacity: [0.95, 1, 0],
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    ease: 'easeIn',
                  }}
                  style={{ left: `${p.left}%`, transform: `scale(${p.scale})` }}
                  className="absolute top-0 will-change-transform"
                >
                  <FlowerPetal kind={p.kind} />
                </motion.div>
              ))}
            </div>
          )}

          {/* Golden meeting aura blooming at center */}
          <motion.div
            aria-hidden="true"
            initial={prefersReduced ? { opacity: 0.5, scale: 1 } : { opacity: 0, scale: 0.5 }}
            animate={
              prefersReduced
                ? { opacity: 0.5, scale: 1 }
                : { opacity: [0, 0, 0.72, 0.48], scale: [0.5, 0.7, 1.35, 1.15] }
            }
            transition={{ duration: prefersReduced ? 0.5 : 4.2, times: [0, 0.52, 0.78, 1] }}
            className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(243,217,133,0.65) 0%, rgba(212,175,55,0.22) 45%, rgba(212,175,55,0) 72%)',
            }}
          />

          {/* Illustrated Bride (enters from LEFT) & Groom (enters from RIGHT) meeting to join hands */}
          <div className="relative flex items-end justify-center w-full max-w-xl px-4">
            <motion.div
              initial={prefersReduced ? { x: 10, opacity: 1 } : { x: '-46vw', opacity: 0.4 }}
              animate={{ x: 14, opacity: 1 }}
              transition={{
                duration: prefersReduced ? 0 : 2.9,
                delay: prefersReduced ? 0 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <IllustratedBride />
            </motion.div>

            {/* Delicate golden sparkle cluster blooming at joined hands */}
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.2 }}
              animate={
                prefersReduced
                  ? { opacity: 1, scale: 1 }
                  : { opacity: [0, 0, 1, 0.92], scale: [0.2, 0.2, 1.38, 1.05] }
              }
              transition={{ duration: prefersReduced ? 0.4 : 4.0, times: [0, 0.68, 0.85, 1] }}
              className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5 text-xl sm:text-2xl text-[#fde68a]"
            >
              <span className="text-xs -mt-5 opacity-80">✧</span>
              <span>✦</span>
              <span className="text-xs mt-5 opacity-80">✧</span>
            </motion.div>

            <motion.div
              initial={prefersReduced ? { x: -10, opacity: 1 } : { x: '46vw', opacity: 0.4 }}
              animate={{ x: -14, opacity: 1 }}
              transition={{
                duration: prefersReduced ? 0 : 2.9,
                delay: prefersReduced ? 0 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <IllustratedGroom />
            </motion.div>
          </div>

          {/* Caption shown as they meet */}
          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: prefersReduced ? 0 : 3.2 }}
            className="relative z-10 mt-6 font-marathi text-lg sm:text-2xl text-[#f3d985] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
          >
            ॥ शुभमंगल सावधान ॥
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
