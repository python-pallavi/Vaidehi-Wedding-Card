import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, Eye, Flame, Flower2 } from 'lucide-react';
import {
  MARATHI_RITUAL_SLIDES,
  MarathiRitualSlide,
  SAPTAPADI_VOWS,
} from '../data/weddingData';
import { CornerFiligree, GoldDivider } from './Ornaments';
import { weddingAudio } from '../utils/audio';

type RitualId = MarathiRitualSlide['id'];

const CARD_PETALS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: ((i * 29) % 90) + 5,
  delay: (i % 5) * 0.09,
  duration: 1.85 + (i % 4) * 0.25,
  drift: (i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 10),
  rotate: (i % 2 === 0 ? 1 : -1) * (120 + (i % 4) * 45),
  kind: i % 3 === 0 ? 'rice' : i % 3 === 1 ? 'marigold' : 'rose',
}));

function RitualCardMedia({
  ritual,
  children,
}: {
  ritual: MarathiRitualSlide;
  children?: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReduced = useReducedMotion();

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReduced) return;

    const loadObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          loadObs.disconnect();
        }
      },
      { rootMargin: '400px 0px', threshold: 0.01 },
    );

    const visObs = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.15 },
    );

    loadObs.observe(el);
    visObs.observe(el);
    return () => {
      loadObs.disconnect();
      visObs.disconnect();
    };
  }, [prefersReduced]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !shouldLoad || videoFailed || prefersReduced) return;
    if (isVisible) {
      const p = v.play();
      if (p !== undefined) {
        p.catch(() => {
          // Poster fallback remains visible if mobile autoplay is restricted
        });
      }
    } else {
      v.pause();
    }
  }, [isVisible, shouldLoad, videoFailed, prefersReduced]);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[16/9] w-full overflow-hidden bg-[#180408]"
    >
      <img
        src={videoFailed ? ritual.imageSrc : ritual.posterSrc}
        alt={ritual.imageAlt}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-center"
      />
      {shouldLoad && !videoFailed && !prefersReduced && (
        <video
          ref={videoRef}
          poster={ritual.posterSrc}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={ritual.imageAlt}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={ritual.videoWebm} type="video/webm" />
          <source src={ritual.videoMp4} type="video/mp4" />
        </video>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1f060c]/80 to-transparent"
      />
      {children}
    </div>
  );
}

/**
 * Ornate golden Indian cast-brass Mandir Ghanti (temple bell) SVG
 */
function TempleBellIllustration({ isRinging }: { isRinging: boolean }) {
  return (
    <svg
      width="74"
      height="92"
      viewBox="0 0 74 92"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_10px_18px_rgba(0,0,0,0.7)]"
    >
      {/* Suspension chain/ring */}
      <line x1="37" y1="0" x2="37" y2="16" stroke="#e8cc72" strokeWidth="2.4" />
      <circle cx="37" cy="18" r="5" stroke="#f6e08e" strokeWidth="2" fill="#9a6e17" />
      {/* Top finial / Kalash handle */}
      <path d="M32 23H42L40 31H34L32 23Z" fill="#d4af37" stroke="#f6e08e" strokeWidth="1" />
      <ellipse cx="37" cy="32" rx="9" ry="3.2" fill="#b88824" stroke="#f6e08e" strokeWidth="0.9" />
      {/* Bell dome body */}
      <path
        d="M27 34C24 46 21 56 12 69H62C53 56 50 46 47 34H27Z"
        fill="#d8ad3b"
        stroke="#fae49d"
        strokeWidth="1.2"
      />
      {/* Left warm highlight stripe */}
      <path
        d="M30 36C27 47 24.5 56.5 18 67H26C31 56.5 32.5 47 34 36H30Z"
        fill="#fce8a2"
        fillOpacity="0.45"
      />
      {/* Right bronze shadow stripe */}
      <path
        d="M44 36C47 47 49.5 56.5 56 67H48C43 56.5 41.5 47 40 36H44Z"
        fill="#82560e"
        fillOpacity="0.45"
      />
      {/* Decorative carved horizontal bands */}
      <path d="M23.5 47C32 49.5 42 49.5 50.5 47" stroke="#6f480a" strokeWidth="1.5" />
      <path d="M18 59C30 62 44 62 56 59" stroke="#6f480a" strokeWidth="1.6" />
      {/* Flared bottom rim */}
      <ellipse cx="37" cy="69.5" rx="25" ry="4.5" fill="#b6831c" stroke="#fae49d" strokeWidth="1.2" />
      {/* Dark interior shadow */}
      <ellipse cx="37" cy="70.2" rx="20" ry="2.8" fill="#4f2d06" />
      {/* Swinging clapper tongue */}
      <motion.g
        animate={
          isRinging
            ? { rotate: [0, -24, 22, -16, 10, -5, 0] }
            : { rotate: 0 }
        }
        transition={{ duration: 2.1, ease: 'easeInOut' }}
        style={{ transformOrigin: '37px 58px' }}
      >
        <line x1="37" y1="62" x2="37" y2="78" stroke="#f3d985" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="37" cy="80.5" r="4.6" fill="#fae49d" stroke="#8a5a0c" strokeWidth="1" />
      </motion.g>
    </svg>
  );
}

function AntarpatCard({
  ritual,
  highlighted,
}: {
  ritual: MarathiRitualSlide;
  highlighted: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [veilParted, setVeilParted] = useState(false);

  return (
    <article
      id="ritual-antarpat"
      className={`relative flex flex-col overflow-hidden border bg-[#290810]/90 shadow-[0_18px_48px_-18px_rgba(0,0,0,0.75)] transition-all duration-300 ${
        highlighted
          ? 'border-[#f6e08e] ring-2 ring-[#e8cc72]/60 shadow-[0_0_38px_-6px_rgba(232,204,114,0.45)]'
          : 'border-[#d4af37]/50'
      }`}
    >
      <CornerFiligree position="tl" className="z-30 !w-6 !h-6" />
      <CornerFiligree position="tr" className="z-30 !w-6 !h-6" />

      <RitualCardMedia ritual={ritual}>
        {/* Top Antique-Gold Curtain Rod & Scalloped Valance */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-2.5 z-20 border-b border-[#f6e08e]/85 bg-gradient-to-b from-[#d9af3b] via-[#9e7114] to-[#5e3d05] shadow-[0_3px_10px_rgba(0,0,0,0.55)]"
        />

        {/* Symmetrical Two-Panel Solid Silk Stage Curtain (Left + Right slide fully off-canvas at opacity 1) */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ x: veilParted ? '-106%' : '0%' }}
          transition={{ duration: prefersReduced ? 0 : 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-10 border-r-[3px] border-[#e8cc72] shadow-[4px_0_18px_rgba(0,0,0,0.55)] will-change-transform"
          style={{
            background:
              'repeating-linear-gradient(90deg, #5d0d1f 0px, #7b142a 14px, #4d0a19 28px, #6c1024 42px)',
          }}
        >
          {/* Woven vertical zari trim along center seam */}
          <div className="absolute inset-y-0 right-1 w-1.5 border-x border-[#f3d985]/70 bg-[#b8861c]/55" />
          {/* Lower golden zari border & tassel dots */}
          <div className="absolute inset-x-0 bottom-0 h-5 border-t-2 border-[#e8cc72]/90 bg-gradient-to-t from-[#7c5308] to-[#b8861c]/85 flex items-center justify-around px-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#fae8a4]" />
            ))}
          </div>
          {/* Auspicious golden शुभ medallion inside left panel edge */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 border-[#f3d985] bg-[#3b0713] flex items-center justify-center shadow-md">
            <span className="font-marathi text-xs font-semibold text-[#fae49d]">शुभ</span>
          </div>
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ x: veilParted ? '106%' : '0%' }}
          transition={{ duration: prefersReduced ? 0 : 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2 z-10 border-l-[3px] border-[#e8cc72] shadow-[-4px_0_18px_rgba(0,0,0,0.55)] will-change-transform"
          style={{
            background:
              'repeating-linear-gradient(90deg, #6c1024 0px, #4d0a19 14px, #7b142a 28px, #5d0d1f 42px)',
          }}
        >
          {/* Woven vertical zari trim along center seam */}
          <div className="absolute inset-y-0 left-1 w-1.5 border-x border-[#f3d985]/70 bg-[#b8861c]/55" />
          {/* Lower golden zari border & tassel dots */}
          <div className="absolute inset-x-0 bottom-0 h-5 border-t-2 border-[#e8cc72]/90 bg-gradient-to-t from-[#7c5308] to-[#b8861c]/85 flex items-center justify-around px-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#fae8a4]" />
            ))}
          </div>
          {/* Auspicious golden लग्न medallion inside right panel edge */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 border-[#f3d985] bg-[#3b0713] flex items-center justify-center shadow-md">
            <span className="font-marathi text-xs font-semibold text-[#fae49d]">लग्न</span>
          </div>
        </motion.div>
      </RitualCardMedia>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-marathi text-xl sm:text-2xl font-semibold text-[#e8cc72]">
            {ritual.marathiTitle}
          </h3>
          <span className="font-display text-lg text-[#faf3e6]/90">
            {ritual.englishTitle}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] tracking-[0.2em] uppercase text-[#f3c6d8]/90">
          {ritual.subtitle}
        </p>
        <p className="mt-3 text-sm leading-[1.65] text-[#f2e4cc]/88 flex-1">
          {ritual.meaning}
        </p>
        <div className="mt-5 pt-4 border-t border-[#d4af37]/25 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setVeilParted((p) => !p)}
            aria-pressed={veilParted}
            className="inline-flex items-center gap-2 rounded-full border border-[#f3d985]/85 bg-gradient-to-r from-[#7c122a] via-[#9c1936] to-[#7c122a] px-4 py-2 text-xs font-medium tracking-[0.08em] text-[#faf3e6] shadow-[0_8px_20px_-6px_rgba(156,25,54,0.65)] transition-all duration-200 hover:border-[#fff0b3] hover:brightness-110 active:scale-95 cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#f6e08e]" aria-hidden="true" />
            <span>{veilParted ? 'Close Silk Curtain' : 'Open Silk Curtain'}</span>
          </button>
          {veilParted && (
            <span className="font-marathi text-xs font-medium text-[#f3d985]">
              ॥ शुभ मुहूर्त ॥
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function MangalashtakCard({
  ritual,
  highlighted,
}: {
  ritual: MarathiRitualSlide;
  highlighted: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [ringCount, setRingCount] = useState(0);
  const [isRinging, setIsRinging] = useState(false);
  const ringTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (ringTimerRef.current !== null) {
        window.clearTimeout(ringTimerRef.current);
      }
    };
  }, []);

  const triggerBell = () => {
    const played = weddingAudio.playTempleBell();
    // Keep visual & sound strictly synchronized (ignore rapid clicks during cooldown)
    if (!played && isRinging) return;
    setRingCount((n) => n + 1);
    setIsRinging(true);
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
    }
    ringTimerRef.current = window.setTimeout(() => {
      setIsRinging(false);
    }, 2350);
  };

  return (
    <article
      id="ritual-mangalashtak"
      className={`relative flex flex-col overflow-hidden border bg-[#290810]/90 shadow-[0_18px_48px_-18px_rgba(0,0,0,0.75)] transition-all duration-300 ${
        highlighted
          ? 'border-[#f6e08e] ring-2 ring-[#e8cc72]/60 shadow-[0_0_38px_-6px_rgba(232,204,114,0.45)]'
          : 'border-[#d4af37]/50'
      }`}
    >
      <CornerFiligree position="tl" className="z-30 !w-6 !h-6" />
      <CornerFiligree position="tr" className="z-30 !w-6 !h-6" />

      <RitualCardMedia ritual={ritual}>
        {/* Subtle clickable suspended brass temple bell with golden sound waves */}
        <div className="pointer-events-none absolute inset-0 flex items-start justify-center pt-0 z-20">
          {/* Concentric Golden Sound Waves radiating on ring */}
          <AnimatePresence>
            {ringCount > 0 && isRinging && !prefersReduced && (
              <div
                key={ringCount}
                aria-hidden="true"
                className="pointer-events-none absolute top-[60px] left-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                {[0, 0.35, 0.7].map((delay, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ scale: 0.45, opacity: 0.85 }}
                    animate={{ scale: 2.8, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.55, delay, ease: 'easeOut' }}
                    className="block absolute -top-12 -left-12 w-24 h-24 rounded-full border-2 border-[#fae49d] shadow-[0_0_18px_rgba(250,228,157,0.7)]"
                  />
                ))}
                {/* Warm golden radial glow behind bell */}
                <motion.span
                  initial={{ scale: 0.7, opacity: 0.7 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 1.9, ease: 'easeOut' }}
                  className="block absolute -top-16 -left-16 w-32 h-32 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(250,228,157,0.65) 0%, rgba(212,175,55,0) 72%)',
                  }}
                />
              </div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            onClick={triggerBell}
            aria-label="Ring the auspicious temple bell"
            animate={
              isRinging && !prefersReduced
                ? { rotate: [0, 22, -19, 14, -9, 5, -2, 0] }
                : { rotate: 0 }
            }
            transition={{ duration: 2.25, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top center' }}
            className="pointer-events-auto cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f6e08e] rounded-b-full"
          >
            <TempleBellIllustration isRinging={isRinging && !prefersReduced} />
          </motion.button>
        </div>

        {/* Auspicious blessing toast while ringing */}
        <AnimatePresence>
          {isRinging && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute bottom-3 inset-x-0 z-30 flex justify-center"
            >
              <span className="rounded-full border border-[#f6e08e]/85 bg-[#1b050a]/88 px-3.5 py-1 font-marathi text-xs text-[#fae49d] shadow-lg">
                ॥ शुभ मंगल सावधान ॥
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </RitualCardMedia>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-marathi text-xl sm:text-2xl font-semibold text-[#e8cc72]">
            {ritual.marathiTitle}
          </h3>
          <span className="font-display text-lg text-[#faf3e6]/90">
            {ritual.englishTitle}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] tracking-[0.2em] uppercase text-[#f3c6d8]/90">
          {ritual.subtitle}
        </p>
        <p className="mt-3 text-sm leading-[1.65] text-[#f2e4cc]/88 flex-1">
          {ritual.meaning}
        </p>
        <div className="mt-5 pt-4 border-t border-[#d4af37]/25 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={triggerBell}
            aria-pressed={isRinging}
            className="inline-flex items-center gap-2 rounded-full border border-[#f6e08e] bg-gradient-to-r from-[#8f6412] via-[#d8ad3b] to-[#8f6412] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-[#24050b] shadow-[0_8px_20px_-6px_rgba(216,173,59,0.65)] transition-all duration-200 hover:brightness-110 active:scale-95 cursor-pointer"
          >
            <motion.span
              animate={isRinging && !prefersReduced ? { rotate: [0, 20, -18, 12, -6, 0] } : { rotate: 0 }}
              transition={{ duration: 1.4 }}
              className="inline-flex"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
            </motion.span>
            <span>{isRinging ? 'Bell Ringing…' : 'Ring Temple Bell'}</span>
          </button>
          {ringCount > 0 && !isRinging && (
            <span className="font-marathi text-xs text-[#f3d985]">मंगलमय नाद</span>
          )}
        </div>
      </div>
    </article>
  );
}

function AkshataCard({
  ritual,
  highlighted,
}: {
  ritual: MarathiRitualSlide;
  highlighted: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [burst, setBurst] = useState(0);

  return (
    <article
      id="ritual-akshata"
      className={`relative flex flex-col overflow-hidden border bg-[#290810]/90 shadow-[0_18px_48px_-18px_rgba(0,0,0,0.75)] transition-all duration-300 ${
        highlighted
          ? 'border-[#f6e08e] ring-2 ring-[#e8cc72]/60 shadow-[0_0_38px_-6px_rgba(232,204,114,0.45)]'
          : 'border-[#d4af37]/50'
      }`}
    >
      <CornerFiligree position="tl" className="z-30 !w-6 !h-6" />
      <CornerFiligree position="tr" className="z-30 !w-6 !h-6" />

      <RitualCardMedia ritual={ritual}>
        <AnimatePresence>
          {burst > 0 && !prefersReduced && (
            <div
              key={burst}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden z-20"
            >
              {CARD_PETALS.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ y: -16, x: 0, rotate: 0, opacity: 0.98 }}
                  animate={{ y: 265, x: p.drift, rotate: p.rotate, opacity: [1, 0.95, 0] }}
                  transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
                  style={{ left: `${p.left}%` }}
                  className="absolute top-0"
                >
                  {p.kind === 'rice' ? (
                    <svg width="8" height="15" viewBox="0 0 8 15" fill="none">
                      <path
                        d="M4 0.5C6.4 3.4 6.8 11.2 4 14.5C1.2 11.2 1.6 3.4 4 0.5Z"
                        fill={p.id % 6 === 0 ? '#fffdf5' : p.id % 6 === 3 ? '#f59e0b' : '#facc15'}
                        stroke={p.id % 6 === 0 ? '#e5dec9' : '#d97706'}
                        strokeWidth="0.5"
                      />
                      <path
                        d="M4 2.4C4.7 5.2 4.7 9.8 4 12.6"
                        stroke="#ffffff"
                        strokeOpacity="0.45"
                        strokeWidth="0.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : p.kind === 'marigold' ? (
                    <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                      <path
                        d="M7 10.2C2.2 8.8 0.5 5.2 2.2 2.2C3.6 0.4 5.4 1.6 7 0.7C8.6 1.6 10.4 0.4 11.8 2.2C13.5 5.2 11.8 8.8 7 10.2Z"
                        fill="#f59e0b"
                      />
                      <path d="M7 9.2L7 2.2" stroke="#fde047" strokeOpacity="0.6" strokeWidth="0.7" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M4.2 1C6.1 3.4 6.3 9.2 4.2 11.6C2.1 9.2 2.3 3.4 4.2 1Z"
                        fill="#fef9c3"
                        stroke="#eab308"
                        strokeWidth="0.45"
                        transform="rotate(-18 4.2 6.3)"
                      />
                      <path
                        d="M9.6 2.2C11.4 4.5 11.6 10.1 9.6 12.5C7.6 10.1 7.8 4.5 9.6 2.2Z"
                        fill="#ffffff"
                        stroke="#e5e0d0"
                        strokeWidth="0.45"
                        transform="rotate(24 9.6 7.3)"
                      />
                    </svg>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </RitualCardMedia>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-marathi text-xl sm:text-2xl font-semibold text-[#e8cc72]">
            {ritual.marathiTitle}
          </h3>
          <span className="font-display text-lg text-[#faf3e6]/90">
            {ritual.englishTitle}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] tracking-[0.2em] uppercase text-[#a7f3d0]/90">
          {ritual.subtitle}
        </p>
        <p className="mt-3 text-sm leading-[1.65] text-[#f2e4cc]/88 flex-1">
          {ritual.meaning}
        </p>
        <div className="mt-5 pt-4 border-t border-[#d4af37]/25 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setBurst((n) => n + 1)}
            className="inline-flex items-center gap-2 rounded-full border border-[#e8cc72]/85 bg-gradient-to-r from-[#0e4a3d] via-[#156956] to-[#0e4a3d] px-4 py-2 text-xs font-medium tracking-[0.08em] text-[#faf3e6] shadow-[0_8px_20px_-6px_rgba(21,105,86,0.65)] transition-all duration-200 hover:border-[#fff0b3] hover:brightness-110 active:scale-95 cursor-pointer"
          >
            <Flower2 className="w-4 h-4 text-[#f6e08e]" aria-hidden="true" />
            <span>Shower Akshata</span>
          </button>
          {burst > 0 && (
            <span className="font-marathi text-xs font-medium text-[#f3d985]">
              अखंड सौभाग्य
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function SaptapadiCard({
  ritual,
  highlighted,
}: {
  ritual: MarathiRitualSlide;
  highlighted: boolean;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const vow = SAPTAPADI_VOWS[stepIdx];

  return (
    <article
      id="ritual-saptapadi"
      className={`relative flex flex-col overflow-hidden border bg-[#290810]/90 shadow-[0_18px_48px_-18px_rgba(0,0,0,0.75)] transition-all duration-300 ${
        highlighted
          ? 'border-[#f6e08e] ring-2 ring-[#e8cc72]/60 shadow-[0_0_38px_-6px_rgba(232,204,114,0.45)]'
          : 'border-[#d4af37]/50'
      }`}
    >
      <CornerFiligree position="tl" className="z-30 !w-6 !h-6" />
      <CornerFiligree position="tr" className="z-30 !w-6 !h-6" />

      <RitualCardMedia ritual={ritual} />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-marathi text-xl sm:text-2xl font-semibold text-[#e8cc72]">
            {ritual.marathiTitle}
          </h3>
          <span className="font-display text-lg text-[#faf3e6]/90">
            {ritual.englishTitle}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] tracking-[0.2em] uppercase text-[#fdba74]/95">
          {ritual.subtitle}
        </p>
        <p className="mt-3 text-sm leading-[1.65] text-[#f2e4cc]/88">
          {ritual.meaning}
        </p>

        <div className="mt-5 pt-4 border-t border-[#d4af37]/25 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Seven steps of Saptapadi">
              {SAPTAPADI_VOWS.map((item, idx) => (
                <button
                  key={item.step}
                  role="tab"
                  type="button"
                  aria-selected={idx === stepIdx}
                  aria-label={`Step ${item.step}: ${item.englishTitle}`}
                  onClick={() => setStepIdx(idx)}
                  className={`w-8 h-8 rounded-full border font-marathi text-xs leading-none transition-all duration-150 cursor-pointer ${
                    idx === stepIdx
                      ? 'border-[#fff0b3] bg-gradient-to-b from-[#f3d985] to-[#b8861c] text-[#24050b] font-bold shadow-[0_6px_16px_-4px_rgba(243,217,133,0.7)] scale-105'
                      : 'border-[#e8cc72]/60 bg-[#3a0d17] text-[#faf3e6] hover:border-[#f6e08e] hover:bg-[#521321]'
                  }`}
                >
                  {item.marathiNum}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fdba74]/45 bg-[#5a2208]/60 px-2.5 py-1 text-[11px] font-medium text-[#ffd8a8]">
              <Flame className="w-3.5 h-3.5 text-[#fb923c]" aria-hidden="true" />
              <span>{vow.englishTitle}</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#f2e4cc]/88 font-marathi">
            {vow.marathiTitle} — <span className="font-sans">{vow.promise}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

const RITUAL_NAV_META: {
  id: RitualId;
  marathi: string;
  english: string;
  icon: typeof Eye;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    id: 'antarpat',
    marathi: 'अंतरपाट',
    english: 'Antarpat',
    icon: Eye,
    activeClass: 'border-[#fff0b3] bg-gradient-to-r from-[#8f1430] to-[#b91c3c] text-[#faf3e6] shadow-[0_10px_26px_-8px_rgba(185,28,60,0.75)]',
    idleClass: 'border-[#e8cc72]/55 bg-[#360b16] text-[#faf3e6] hover:border-[#f6e08e] hover:bg-[#4c1020]',
  },
  {
    id: 'mangalashtak',
    marathi: 'मंगलाष्टके',
    english: 'Mangalashtak',
    icon: Bell,
    activeClass: 'border-[#fff0b3] bg-gradient-to-r from-[#9e7114] to-[#d8ad3b] text-[#24050b] shadow-[0_10px_26px_-8px_rgba(216,173,59,0.75)]',
    idleClass: 'border-[#e8cc72]/55 bg-[#360b16] text-[#faf3e6] hover:border-[#f6e08e] hover:bg-[#4c1020]',
  },
  {
    id: 'akshata',
    marathi: 'अक्षता',
    english: 'Akshata',
    icon: Flower2,
    activeClass: 'border-[#fff0b3] bg-gradient-to-r from-[#0e4a3d] to-[#16705b] text-[#faf3e6] shadow-[0_10px_26px_-8px_rgba(22,112,91,0.75)]',
    idleClass: 'border-[#e8cc72]/55 bg-[#360b16] text-[#faf3e6] hover:border-[#f6e08e] hover:bg-[#4c1020]',
  },
  {
    id: 'saptapadi',
    marathi: 'सप्तपदी',
    english: 'Saptapadi',
    icon: Flame,
    activeClass: 'border-[#fff0b3] bg-gradient-to-r from-[#9a3412] to-[#d97706] text-[#faf3e6] shadow-[0_10px_26px_-8px_rgba(217,119,6,0.75)]',
    idleClass: 'border-[#e8cc72]/55 bg-[#360b16] text-[#faf3e6] hover:border-[#f6e08e] hover:bg-[#4c1020]',
  },
];

export function SceneRitualSlides() {
  const [antarpat, mangalashtak, akshata, saptapadi] = MARATHI_RITUAL_SLIDES;
  const [activeRitual, setActiveRitual] = useState<RitualId>('antarpat');

  const handleSelectRitual = (id: RitualId) => {
    setActiveRitual(id);
    const card = document.getElementById(`ritual-${id}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section
      id="traditions"
      aria-label="Four Sacred Maharashtrian Wedding Rituals"
      className="relative w-full overflow-hidden py-16 sm:py-22 bg-gradient-to-b from-[#23060d] via-[#1b050a] to-[#23060d] border-t border-[#d4af37]/20"
    >
      <div className="relative z-10 mx-auto max-w-6xl w-full px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-marathi text-xl sm:text-2xl lg:text-[1.9rem] font-semibold text-[#e8cc72]">
            लग्नातील चार मंगल विधी
          </p>
          <h2 className="mt-1.5 font-editorial text-xl sm:text-2xl font-medium text-[#faf3e6]">
            Four Sacred Rituals of the Muhurat
          </h2>
          <GoldDivider className="my-4" />
          <p className="text-sm text-[#f2e4cc]/82 leading-relaxed">
            A quick guide to the four traditional Maharashtrian ceremonies performed during the wedding muhurat—each carrying centuries of blessings and meaning.
          </p>
        </div>

        {/* High-contrast, clearly identifiable 4-ritual navigation buttons */}
        <div
          role="navigation"
          aria-label="Select a wedding ritual"
          className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto"
        >
          {RITUAL_NAV_META.map((item) => {
            const Icon = item.icon;
            const isActive = activeRitual === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectRitual(item.id)}
                className={`flex items-center justify-center gap-2.5 rounded-lg border px-3.5 py-3 text-left transition-all duration-200 cursor-pointer ${
                  isActive ? item.activeClass : item.idleClass
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                    isActive
                      ? 'border-current/40 bg-black/15'
                      : 'border-[#e8cc72]/40 bg-[#23060d]'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-marathi text-sm font-semibold leading-tight truncate">
                    {item.marathi}
                  </span>
                  <span className="block text-[10px] tracking-[0.14em] uppercase opacity-90 truncate">
                    {item.english}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-9 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          <AntarpatCard ritual={antarpat} highlighted={activeRitual === 'antarpat'} />
          <MangalashtakCard ritual={mangalashtak} highlighted={activeRitual === 'mangalashtak'} />
          <AkshataCard ritual={akshata} highlighted={activeRitual === 'akshata'} />
          <SaptapadiCard ritual={saptapadi} highlighted={activeRitual === 'saptapadi'} />
        </div>
      </div>
    </section>
  );
}
