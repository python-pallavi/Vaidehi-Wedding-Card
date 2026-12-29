import { motion, useReducedMotion } from 'framer-motion';
import {
  CONFIRMED_WEDDING,
  CustomWeddingDetails,
  FAMILY_PHOTOS,
  getPhotoById,
} from '../data/weddingData';
import { CornerFiligree, GoldDivider, SafeImage } from './Ornaments';

function LotusMedallion() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 42 42"
      fill="none"
      aria-hidden="true"
      className="text-[#d4af37]/55"
    >
      <path
        d="M21 6C24 12 24 18 21 24C18 18 18 12 21 6Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M21 24C15 21 11 17 9 12C15 13 19 17 21 24Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M21 24C27 21 31 17 33 12C27 13 23 17 21 24Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M11 27C16 25 26 25 31 27"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="21" cy="31" r="1.5" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

function FamilyFrame({
  relation,
  marathiRelation,
  name,
  photoSrc,
  photoAlt,
  photoClassName = 'object-[50%_18%]',
}: {
  relation: string;
  marathiRelation: string;
  name: string;
  photoSrc?: string;
  photoAlt?: string;
  photoClassName?: string;
}) {
  const hasName = name.trim().length > 0;
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-36 h-48 sm:w-40 sm:h-52 overflow-hidden rounded-t-[999px] rounded-b-sm border border-[#e8cc72]/65 bg-gradient-to-b from-[#3b0c17]/80 via-[#2a0810]/85 to-[#1c0409]/92 flex items-center justify-center shadow-[0_14px_30px_-12px_rgba(0,0,0,0.75)]">
        {photoSrc ? (
          <SafeImage
            src={photoSrc}
            alt={photoAlt ?? (name || relation)}
            className={`h-full w-full object-cover ${photoClassName}`}
            fallbackTitle={name || relation}
          />
        ) : (
          <LotusMedallion />
        )}
      </div>
      <p className="mt-3.5 text-[11px] tracking-[0.18em] uppercase text-[#e8cc72]">
        {relation}
      </p>
      <p className="font-marathi text-xs text-[#f2e4cc]/80 mt-0.5">
        {marathiRelation}
      </p>
      {hasName && (
        <p className="mt-1.5 font-display text-lg sm:text-xl font-medium text-[#faf3e6] leading-snug">
          {name}
        </p>
      )}
    </div>
  );
}

export function SceneFamilies({
  customDetails,
}: {
  customDetails: CustomWeddingDetails;
}) {
  const prefersReduced = useReducedMotion();
  const unionHandsPhoto = getPhotoById('hands-rings-va');

  return (
    <section
      id="families"
      aria-label="Parents and Family"
      className="relative min-h-[100svh] w-full overflow-hidden py-16 sm:py-20 bg-[#23060d] peshwai-lattice flex items-center"
    >
      <div className="relative z-10 mx-auto max-w-6xl w-full px-6 sm:px-10">
        <div className="text-center max-w-3xl mx-auto">
          <p className="font-marathi text-lg sm:text-xl text-[#e8cc72]">
            आई-वडील आणि परिवार
          </p>
          <h2 className="mt-1.5 font-editorial text-[clamp(1.65rem,3vw,2.4rem)] font-semibold text-[#faf3e6] leading-tight">
            Parents &amp; Family
          </h2>
          <GoldDivider className="my-4" />
          <p className="text-sm text-[#f2e4cc]/85 leading-relaxed">
            With love and blessings from the {CONFIRMED_WEDDING.brideLast} and{' '}
            {CONFIRMED_WEDDING.groomLast} families as they unite in celebration.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {/* Bride's Parents */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75 }}
            className="relative royal-frame-border bg-[#2b0811]/78 px-6 sm:px-10 py-8 sm:py-9 text-center"
          >
            <CornerFiligree position="tl" />
            <CornerFiligree position="tr" />
            <CornerFiligree position="bl" />
            <CornerFiligree position="br" />

            <p className="text-[11px] tracking-[0.22em] uppercase text-[#e8cc72]">
              Bride’s Parents
            </p>
            <h3 className="mt-1.5 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#faf3e6]">
              The {CONFIRMED_WEDDING.brideLast} Family
            </h3>
            <p className="mt-1 font-marathi text-xs sm:text-sm text-[#e8cc72]/85">
              वधू पक्ष · जहागीरदार परिवार
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <FamilyFrame
                relation="Bride’s Father"
                marathiRelation="वडील"
                name={customDetails.brideFather}
                photoSrc={FAMILY_PHOTOS.brideFather.src}
                photoAlt={FAMILY_PHOTOS.brideFather.alt}
                photoClassName="object-[50%_18%] scale-[1.58] origin-[52%_20%]"
              />
              <FamilyFrame
                relation="Bride’s Mother"
                marathiRelation="आई"
                name={customDetails.brideMother}
                photoSrc={FAMILY_PHOTOS.brideMother.src}
                photoAlt={FAMILY_PHOTOS.brideMother.alt}
                photoClassName="object-[50%_18%] scale-[1.48] origin-[50%_20%]"
              />
            </div>

            {customDetails.brideGrandparents.trim() && (
              <p className="mt-8 pt-6 border-t border-[#d4af37]/25 text-sm text-[#f2e4cc]/92">
                <span className="block text-[10px] tracking-[0.2em] uppercase text-[#e8cc72]/80 mb-1">
                  With Blessings Of
                </span>
                {customDetails.brideGrandparents}
              </p>
            )}
          </motion.div>

          {/* Groom's Parents */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="relative royal-frame-border bg-[#2b0811]/78 px-6 sm:px-10 py-8 sm:py-9 text-center"
          >
            <CornerFiligree position="tl" />
            <CornerFiligree position="tr" />
            <CornerFiligree position="bl" />
            <CornerFiligree position="br" />

            <p className="text-[11px] tracking-[0.22em] uppercase text-[#e8cc72]">
              Groom’s Parents
            </p>
            <h3 className="mt-1.5 font-display text-2xl sm:text-[1.75rem] font-semibold text-[#faf3e6]">
              The {CONFIRMED_WEDDING.groomLast} Family
            </h3>
            <p className="mt-1 font-marathi text-xs sm:text-sm text-[#e8cc72]/85">
              वर पक्ष · तपकीरे परिवार
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <FamilyFrame
                relation="Groom’s Father"
                marathiRelation="वडील"
                name={customDetails.groomFather}
                photoSrc={FAMILY_PHOTOS.groomFather.src}
                photoAlt={FAMILY_PHOTOS.groomFather.alt}
                photoClassName="object-[50%_14%]"
              />
              <FamilyFrame
                relation="Groom’s Mother"
                marathiRelation="आई"
                name={customDetails.groomMother}
                photoSrc={FAMILY_PHOTOS.groomMother.src}
                photoAlt={FAMILY_PHOTOS.groomMother.alt}
                photoClassName="object-[50%_12%]"
              />
            </div>

            {customDetails.groomGrandparents.trim() && (
              <p className="mt-8 pt-6 border-t border-[#d4af37]/25 text-sm text-[#f2e4cc]/92">
                <span className="block text-[10px] tracking-[0.2em] uppercase text-[#e8cc72]/80 mb-1">
                  With Blessings Of
                </span>
                {customDetails.groomGrandparents}
              </p>
            )}
          </motion.div>
        </div>

        {/* Visual Union Bridge: Engagement Hands & VA Mehendi connecting both families */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 sm:mt-12 flex flex-col items-center text-center"
        >
          <div className="flex w-full max-w-4xl items-center justify-center gap-4 sm:gap-7">
            <div aria-hidden="true" className="hidden sm:flex flex-1 items-center gap-2">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/45 to-[#e8cc72]/80" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#e8cc72]/85" />
            </div>

            <figure className="relative mx-auto w-full max-w-[340px] sm:max-w-[390px] border border-[#e8cc72]/70 bg-[#1b050a] p-1.5 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85)]">
              <CornerFiligree position="tl" className="z-10 !w-5 !h-5" />
              <CornerFiligree position="tr" className="z-10 !w-5 !h-5" />
              <CornerFiligree position="bl" className="z-10 !w-5 !h-5" />
              <CornerFiligree position="br" className="z-10 !w-5 !h-5" />
              <div className="aspect-[1600/1287] w-full overflow-hidden border border-[#d4af37]/30 bg-[#1b050a]">
                <SafeImage
                  src={unionHandsPhoto.src}
                  alt={unionHandsPhoto.alt}
                  className="h-full w-full object-cover object-center"
                  fallbackTitle={unionHandsPhoto.caption}
                />
              </div>
            </figure>

            <div aria-hidden="true" className="hidden sm:flex flex-1 items-center gap-2">
              <span className="h-1.5 w-1.5 rotate-45 bg-[#e8cc72]/85" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#d4af37]/45 to-[#e8cc72]/80" />
            </div>
          </div>

          <div className="mt-4">
            <p className="font-marathi text-base sm:text-lg text-[#e8cc72]">
              {unionHandsPhoto.marathiCaption}
            </p>
            <p className="mt-1 text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#f2e4cc]/80">
              {CONFIRMED_WEDDING.brideLast} &amp; {CONFIRMED_WEDDING.groomLast} · One Promise
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
