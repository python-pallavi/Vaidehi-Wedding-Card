import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import {
  CONFIRMED_WEDDING,
  GENERATED_ASSETS,
  getPhotoById,
} from '../data/weddingData';
import { GoldDivider, PeshwaiArchFrame, PetalField, SafeImage } from './Ornaments';

export function SceneOpening() {
  const prefersReduced = useReducedMotion();
  const openingCouplePhoto = getPhotoById('forehead-touch');

  return (
    <section
      id="opening"
      aria-label="Opening"
      className="relative min-h-[100svh] w-full overflow-hidden flex items-center justify-center bg-[#1b050a] pt-28 pb-16 sm:py-20"
    >
      {/* Background Peshwai Palace Courtyard */}
      <div className="absolute inset-0">
        <SafeImage
          src={GENERATED_ASSETS.ganpatiOpeningBg}
          alt="Royal Maharashtrian Peshwai palace doorway illuminated by brass samai lamps and marigold garlands"
          className="h-full w-full object-cover object-center opacity-70"
          fallbackTitle="Royal Peshwai Opening"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(42,8,16,0.42) 0%, rgba(27,5,10,0.82) 72%, rgba(16,3,6,0.95) 100%)',
          }}
        />
      </div>

      <PetalField density="subtle" palette="marigold" />

      {/* Direct Opening Composition: Wedding Photograph + Open-Eyes Shri Ganesh */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Real Wedding-Themed Couple Photograph */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 order-2 lg:order-1 mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[360px]"
          >
            <PeshwaiArchFrame className="aspect-[2/3]">
              <SafeImage
                src={openingCouplePhoto.src}
                alt={openingCouplePhoto.alt}
                className="h-full w-full object-cover object-top"
                fallbackTitle="Vaidehi & Aniruddha"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1b050a]/85 to-transparent" />
              <p className="absolute bottom-4 inset-x-4 text-center font-marathi text-xs sm:text-sm text-[#f2e4cc]">
                {openingCouplePhoto.marathiCaption}
              </p>
            </PeshwaiArchFrame>
          </motion.div>

          {/* Right: Open-Eyes Lord Shri Ganesh Invocation & Names */}
          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col items-center text-center">
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-marathi text-sm sm:text-base tracking-[0.06em] text-[#e8cc72] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
            >
              ॥ श्री गणेशाय नमः ॥
            </motion.p>

            {/* Open-Eyes Lord Shri Ganesh Portrait Medallion — framed tightly to keep rich royal maroon backdrop only */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative my-5 flex items-center justify-center"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(212,175,55,0.28) 0%, rgba(212,175,55,0) 70%)',
                }}
              />
              <div className="relative h-48 w-48 sm:h-56 sm:w-56 md:h-64 md:w-64 overflow-hidden rounded-full border-2 border-[#d4af37]/75 bg-[#2a0810] shadow-[0_20px_54px_rgba(0,0,0,0.82)]">
                <SafeImage
                  src={GENERATED_ASSETS.ganpatiOpenEyes}
                  alt="Traditional royal Maharashtrian illustration of Lord Shri Ganesh with serene open eyes"
                  className="h-full w-full object-cover object-[50%_20%] scale-[1.52]"
                  fallbackTitle="॥ श्री गणेशाय नमः ॥"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    boxShadow: 'inset 0 0 26px 10px rgba(42, 8, 16, 0.72)',
                  }}
                />
              </div>
            </motion.div>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.22 }}
              className="font-marathi text-base sm:text-lg text-[#faf3e6] tracking-[0.08em]"
            >
              ॥ शुभविवाह ॥
            </motion.p>

            <GoldDivider className="my-3.5" />

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.3 }}
              className="font-display gold-foil-text text-[clamp(2rem,4vw,3.15rem)] font-semibold leading-[1.1] tracking-[0.02em]"
            >
              {CONFIRMED_WEDDING.brideFirst} &amp; {CONFIRMED_WEDDING.groomFirst}
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.42 }}
              className="mt-3 max-w-md font-marathi text-sm sm:text-base text-[#f2e4cc]/90 leading-relaxed"
            >
              {CONFIRMED_WEDDING.marathiEmotionalTagline}
            </motion.p>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.52 }}
              className="mt-2.5 text-[11px] tracking-[0.2em] uppercase text-[#e8cc72]/85"
            >
              {CONFIRMED_WEDDING.mainTagline}
            </motion.p>

            {/* Subtle scroll cue — no button */}
            <div
              aria-hidden="true"
              className="mt-8 flex flex-col items-center gap-1.5 text-[#e8cc72]/70"
            >
              <span className="text-[10px] tracking-[0.26em] uppercase">Scroll</span>
              <ChevronDown className="w-4 h-4 animate-bounce" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
