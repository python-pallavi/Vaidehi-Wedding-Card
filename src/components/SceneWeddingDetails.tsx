import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import {
  CONFIRMED_WEDDING,
  GENERATED_ASSETS,
  getPhotoById,
} from '../data/weddingData';
import {
  CornerFiligree,
  GoldDivider,
  PeshwaiArchFrame,
  SafeImage,
} from './Ornaments';

export function SceneWeddingDetails() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const couplePhoto = getPhotoById('royal-seated');

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.0, 1.05]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['-4%', '5%']);

  return (
    <section
      ref={sectionRef}
      id="details"
      aria-label="Wedding Details"
      className="relative min-h-[100svh] w-full overflow-hidden flex items-center bg-[#180408] py-24 sm:py-28"
    >
      {/* Parallax Traditional Maharashtrian Mandap Backdrop */}
      <motion.div
        style={prefersReduced ? undefined : { scale: bgScale, y: bgY }}
        className="absolute inset-0 will-change-transform"
      >
        <SafeImage
          src={GENERATED_ASSETS.mandapRevealHero}
          alt="Grand traditional Maharashtrian wedding mandap with banana leaves, marigold garlands, brass samai lamps, and sacred havan kund"
          className="h-full w-full object-cover object-center"
          fallbackTitle="Maharashtrian Wedding Mandap"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(28,6,11,0.46) 0%, rgba(24,5,9,0.68) 60%, rgba(16,3,6,0.88) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Unified Wedding Details Panel */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative border border-[#e8cc72]/75 bg-[#23060d]/82 backdrop-blur-md px-7 sm:px-12 py-11 sm:py-14 text-center shadow-[0_32px_90px_-16px_rgba(0,0,0,0.9)]"
          >
            <CornerFiligree position="tl" />
            <CornerFiligree position="tr" />
            <CornerFiligree position="bl" />
            <CornerFiligree position="br" />

            <p className="font-marathi text-sm sm:text-base text-[#e8cc72]">
              ॥ शुभ मंगल सावधान ॥
            </p>
            <p className="mt-1.5 text-[11px] tracking-[0.22em] uppercase text-[#f2e4cc]/75">
              With the blessings of both families
            </p>

            {/* Bride & Groom Full Names */}
            <div className="mt-6">
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#e8cc72]/80">
                Bride
              </p>
              <h2 className="mt-0.5 font-display gold-foil-text text-[clamp(1.7rem,3vw,2.35rem)] font-semibold leading-[1.12]">
                {CONFIRMED_WEDDING.brideFull}
              </h2>

              <div className="my-3 flex items-center justify-center gap-3" aria-hidden="true">
                <span className="h-px w-8 bg-[#d4af37]/60" />
                <span className="font-display italic text-lg text-[#e8cc72]">&amp;</span>
                <span className="h-px w-8 bg-[#d4af37]/60" />
              </div>

              <p className="text-[10px] tracking-[0.24em] uppercase text-[#e8cc72]/80">
                Groom
              </p>
              <h2 className="mt-0.5 font-display gold-foil-text text-[clamp(1.7rem,3vw,2.35rem)] font-semibold leading-[1.12]">
                {CONFIRMED_WEDDING.groomFull}
              </h2>
            </div>

            <GoldDivider className="my-7" />

            {/* Date, Muhurat & Venue together in ONE layout */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_0.85fr_1.2fr] gap-5 text-center">
              <div>
                <CalendarDays className="w-4 h-4 mx-auto text-[#e8cc72] mb-2" aria-hidden="true" />
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#e8cc72]/80">
                  Date &amp; Day
                </p>
                <p className="mt-1 font-editorial text-[15px] font-semibold text-[#faf3e6]">
                  {CONFIRMED_WEDDING.dateEnglish}
                </p>
                <p className="text-xs text-[#f2e4cc]/85 mt-0.5">
                  {CONFIRMED_WEDDING.dayEnglish}
                </p>
                <p className="font-marathi text-xs text-[#e8cc72]/85 mt-0.5">
                  {CONFIRMED_WEDDING.dateMarathi}
                </p>
              </div>

              <div className="sm:border-x sm:border-[#d4af37]/30 sm:px-3">
                <Clock className="w-4 h-4 mx-auto text-[#e8cc72] mb-2" aria-hidden="true" />
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#e8cc72]/80">
                  Shubh Muhurat
                </p>
                <p className="mt-1 font-editorial text-lg font-semibold text-[#faf3e6] tabular-nums">
                  {CONFIRMED_WEDDING.muhuratEnglish}
                </p>
                <p className="font-marathi text-xs text-[#e8cc72]/85 mt-1">
                  {CONFIRMED_WEDDING.muhuratMarathi}
                </p>
              </div>

              <div>
                <MapPin className="w-4 h-4 mx-auto text-[#e8cc72] mb-2" aria-hidden="true" />
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#e8cc72]/80">
                  Venue
                </p>
                <p className="mt-1 font-editorial text-[15px] leading-snug font-semibold text-[#faf3e6]">
                  {CONFIRMED_WEDDING.venueName}
                </p>
                <p className="text-xs text-[#f2e4cc]/85 mt-0.5 leading-relaxed">
                  {CONFIRMED_WEDDING.venueAddress}
                </p>
              </div>
            </div>

            <p className="mt-6 pt-4 border-t border-[#d4af37]/25 font-marathi text-sm sm:text-base text-[#e8cc72]">
              {CONFIRMED_WEDDING.marathiCoupleLine}
            </p>
          </motion.div>

          {/* Complementary Authentic Couple Portrait */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 mx-auto w-full max-w-[330px]"
          >
            <PeshwaiArchFrame className="aspect-[2/3]">
              <SafeImage
                src={couplePhoto.src}
                alt={couplePhoto.alt}
                className="h-full w-full object-cover object-top"
                fallbackTitle={couplePhoto.caption}
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1b050a]/85 to-transparent" />
              <p className="absolute bottom-4 inset-x-4 text-center font-marathi text-xs sm:text-sm text-[#f2e4cc]">
                {couplePhoto.marathiCaption}
              </p>
            </PeshwaiArchFrame>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
