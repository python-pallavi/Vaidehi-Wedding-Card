import { useCallback, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CONFIRMED_WEDDING,
  FAMILY_PHOTOS,
  GENERATED_ASSETS,
} from '../data/weddingData';
import {
  formatCountdownDays,
  formatTwoDigits,
} from '../utils/countdown';
import { useWeddingCountdown } from './FloatingWidgets';
import { BlessingCeremonyOverlay } from './BlessingCeremonyOverlay';
import { CornerFiligree, GoldDivider, SafeImage } from './Ornaments';

export function SceneClosing() {
  const prefersReduced = useReducedMotion();
  const countdown = useWeddingCountdown();
  const closingPhoto = FAMILY_PHOTOS.bothFamiliesGroup;

  const [ceremonyActive, setCeremonyActive] = useState(false);
  const [ceremonyRunKey, setCeremonyRunKey] = useState(0);
  const [hasBlessed, setHasBlessed] = useState(false);

  const handleSendBlessings = () => {
    if (ceremonyActive) return;
    setCeremonyRunKey((k) => k + 1);
    setCeremonyActive(true);
  };

  const handleCeremonyComplete = useCallback(() => {
    setCeremonyActive(false);
    setHasBlessed(true);
  }, []);

  return (
    <section
      id="closing"
      aria-label="Closing Welcome and Flower Blessings"
      className="relative min-h-[100svh] w-full overflow-hidden flex items-center justify-center bg-[#1b050a] py-14 sm:py-16 border-t border-[#d4af37]/25"
    >
      {/* Rich Paithani Silk Backdrop */}
      <div className="absolute inset-0">
        <SafeImage
          src={GENERATED_ASSETS.paithaniSilkTexture}
          alt="Traditional Maharashtrian Paithani silk weave with antique gold zari detailing"
          className="h-full w-full object-cover object-center opacity-32"
          fallbackTitle="Paithani Royal Finale"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(46,9,18,0.6) 0%, rgba(27,5,10,0.88) 70%, rgba(16,3,6,0.96) 100%)',
          }}
        />
      </div>

      {/* Full-Screen Flower Shower + Illustrated Bride & Groom Meeting Overlay */}
      <BlessingCeremonyOverlay
        active={ceremonyActive}
        runKey={ceremonyRunKey}
        onComplete={handleCeremonyComplete}
      />

      <div className="relative z-10 mx-auto w-full max-w-3xl px-6 sm:px-10">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative border border-[#e8cc72]/60 bg-[#23060d]/82 backdrop-blur-md px-6 sm:px-10 py-8 sm:py-9 text-center shadow-[0_32px_80px_-20px_rgba(0,0,0,0.88)]"
        >
          <CornerFiligree position="tl" />
          <CornerFiligree position="tr" />
          <CornerFiligree position="bl" />
          <CornerFiligree position="br" />

          {/* 1. Real Uploaded Both-Families Group Photograph — full width framing so no faces are cropped */}
          <div className="mx-auto max-w-[490px] sm:max-w-[540px] overflow-hidden border border-[#d4af37]/70 bg-[#1b050a] p-1.5 shadow-[0_20px_48px_-16px_rgba(0,0,0,0.75)]">
            <div className="aspect-[3/2] overflow-hidden">
              <SafeImage
                src={closingPhoto.src}
                alt={closingPhoto.alt}
                className="h-full w-full object-cover object-[50%_18%]"
                fallbackTitle="Vaidehi & Aniruddha with Both Families"
              />
            </div>
          </div>

          {/* 2. Welcome Message */}
          <h2 className="mt-5 font-display gold-foil-text text-[clamp(1.7rem,3vw,2.25rem)] font-semibold leading-tight">
            We’re Waiting for You!
          </h2>
          <p className="mt-2.5 text-sm leading-[1.6] text-[#faf3e6]/92 max-w-lg mx-auto">
            Pack your bags, get ready for the celebration and come join us for our special day!
          </p>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#f2e4cc]/82 max-w-md mx-auto">
            Your presence and blessings will make our celebration even more beautiful. We can’t wait to welcome you!
          </p>

          <GoldDivider className="my-4" />

          {/* 3. Live Countdown to 27 January 2027, 9:56 AM IST */}
          <div aria-label="Live wedding countdown">
            {countdown.isComplete ? (
              <p className="font-marathi text-lg text-[#e8cc72]">
                शुभ विवाह सोहळा संपन्न!
              </p>
            ) : (
              <div className="flex items-center justify-center gap-3 sm:gap-5 tabular-nums">
                {[
                  { value: formatCountdownDays(countdown.days), label: 'Days' },
                  { value: formatTwoDigits(countdown.hours), label: 'Hours' },
                  { value: formatTwoDigits(countdown.minutes), label: 'Minutes' },
                  { value: formatTwoDigits(countdown.seconds), label: 'Seconds' },
                ].map((unit, idx) => (
                  <div key={unit.label} className="flex items-center gap-3 sm:gap-5">
                    {idx > 0 && (
                      <span className="text-[#d4af37]/45 text-lg" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <div className="text-center min-w-[44px] sm:min-w-[54px]">
                      <span className="block font-editorial text-2xl sm:text-[1.75rem] font-semibold text-[#faf3e6] leading-none">
                        {unit.value}
                      </span>
                      <span className="mt-1 block text-[10px] tracking-[0.18em] uppercase text-[#e8cc72]/80">
                        {unit.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Interactive Flower Blessing Button */}
          <div className="mt-6">
            <button
              type="button"
              onClick={handleSendBlessings}
              disabled={ceremonyActive}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#f3d985] bg-gradient-to-r from-[#b08724] via-[#e8cc72] to-[#b08724] px-7 py-3 text-xs sm:text-sm font-medium tracking-[0.06em] text-[#2a0810] shadow-[0_14px_34px_-10px_rgba(232,204,114,0.55)] transition-transform duration-200 hover:scale-[1.03] disabled:opacity-70 cursor-pointer"
            >
              <span>🌸 Send Your Flower Blessings 🌸</span>
            </button>
          </div>

          {/* 5. Thank-You Message revealed after the animation finishes */}
          <AnimatePresence>
            {hasBlessed && (
              <motion.div
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="mt-5 pt-4 border-t border-[#d4af37]/30 space-y-1"
              >
                <p className="font-display text-xl sm:text-2xl font-semibold text-[#e8cc72]">
                  Thank You for Your Blessings! ❤️
                </p>
                <p className="text-sm text-[#f2e4cc]/90">
                  Your love and blessings mean the world to us.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <span className="sr-only">
            {CONFIRMED_WEDDING.brideFull} and {CONFIRMED_WEDDING.groomFull}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
