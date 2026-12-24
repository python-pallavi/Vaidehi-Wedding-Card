import { useEffect, useRef, useState } from 'react';
import { X, RotateCcw, Settings2, Music2, AlertCircle, Check } from 'lucide-react';
import {
  CustomWeddingDetails,
  DEFAULT_CUSTOM_DETAILS,
} from '../data/weddingData';
import { ManageMusicSection, ManageMusicSectionProps } from './MusicControlsDrawer';

export type OwnerEditFocusSection = 'family' | 'music';

export function CustomizerDrawer({
  open,
  initialSection = 'family',
  details,
  musicProps,
  onClose,
  onSave,
}: {
  open: boolean;
  initialSection?: OwnerEditFocusSection;
  details: CustomWeddingDetails;
  musicProps: Omit<ManageMusicSectionProps, 'active'>;
  onClose: () => void;
  onSave: (next: CustomWeddingDetails) => Promise<void>;
}) {
  const [draft, setDraft] = useState<CustomWeddingDetails>(details);
  const [activeTab, setActiveTab] = useState<OwnerEditFocusSection>(initialSection);
  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [detailsSaved, setDetailsSaved] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const familySectionRef = useRef<HTMLFormElement>(null);
  const musicSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setDraft(details);
  }, [details, open]);

  useEffect(() => {
    if (!open) {
      setDetailsError(null);
      setDetailsSaved(false);
      return undefined;
    }
    setActiveTab(initialSection);
    const timer = window.setTimeout(() => {
      if (initialSection === 'music' && musicSectionRef.current) {
        musicSectionRef.current.scrollIntoView({ behavior: 'auto', block: 'start' });
      } else if (initialSection === 'family' && familySectionRef.current) {
        familySectionRef.current.scrollIntoView({ behavior: 'auto', block: 'start' });
      } else if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    }, 30);
    return () => window.clearTimeout(timer);
  }, [open, initialSection]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const update = <K extends keyof CustomWeddingDetails>(
    key: K,
    value: CustomWeddingDetails[K],
  ) => {
    setDetailsSaved(false);
    setDetailsError(null);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingDetails) return;
    setSavingDetails(true);
    setDetailsError(null);
    setDetailsSaved(false);
    try {
      await onSave(draft);
      setDetailsSaved(true);
    } catch (err) {
      setDetailsError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not save family details permanently.',
      );
    } finally {
      setSavingDetails(false);
    }
  };

  const jumpToSection = (section: OwnerEditFocusSection) => {
    setActiveTab(section);
    if (section === 'music' && musicSectionRef.current) {
      musicSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (familySectionRef.current) {
      familySectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Edit invitation details and music"
      onClick={onClose}
    >
      <div
        ref={scrollContainerRef}
        className="relative h-full w-full max-w-md overflow-y-auto border-l border-[#d4af37]/45 bg-[#22060d] text-[#faf3e6] shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#d4af37]/25">
          <div>
            <p className="font-marathi text-sm text-[#e8cc72]">
              परिवार, स्थळ आणि संगीत
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#faf3e6]">
              Owner Edit Panel
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner edit panel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/45 text-[#e8cc72] hover:border-[#faf3e6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Clear Quick-Jump Navigation Alongside Both Sections */}
        <div
          className="mt-4 grid grid-cols-2 gap-2"
          role="navigation"
          aria-label="Owner edit sections"
        >
          <button
            type="button"
            onClick={() => jumpToSection('music')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium tracking-[0.06em] transition cursor-pointer ${
              activeTab === 'music'
                ? 'border-[#e8cc72] bg-[#3a0d18] text-[#fae49d]'
                : 'border-[#d4af37]/30 bg-[#180408] text-[#f2e4cc]/80 hover:border-[#e8cc72]/60'
            }`}
          >
            <Music2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Change Music</span>
          </button>
          <button
            type="button"
            onClick={() => jumpToSection('family')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium tracking-[0.06em] transition cursor-pointer ${
              activeTab === 'family'
                ? 'border-[#e8cc72] bg-[#3a0d18] text-[#fae49d]'
                : 'border-[#d4af37]/30 bg-[#180408] text-[#f2e4cc]/80 hover:border-[#e8cc72]/60'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Family Details</span>
          </button>
        </div>

        {/* Always-Visible Change & Upload Music Section Right Inside Owner Edit Panel */}
        <section
          ref={musicSectionRef}
          id="owner-manage-music"
          aria-label="Manage Music"
          className="mt-6 pt-5 pb-6 border-t border-b border-[#d4af37]/30 scroll-mt-6"
        >
          <ManageMusicSection active={open} {...musicProps} />
        </section>

        {/* Family & Venue Details Editing Options (Permanent Shared Storage) */}
        <form
          ref={familySectionRef}
          id="owner-family-details"
          onSubmit={handleSubmit}
          className="mt-6 space-y-7 scroll-mt-6"
        >
          <div>
            <h3 className="text-xs tracking-[0.2em] uppercase text-[#e8cc72] font-semibold">
              Family Details
            </h3>
            <p className="mt-1 text-xs text-[#f2e4cc]/70">
              Update parent names or optional venue notes for all guests.
            </p>
          </div>

          <fieldset className="space-y-3.5">
            <legend className="text-xs tracking-[0.2em] uppercase text-[#e8cc72] font-medium">
              Jahagirdar Family (Bride)
            </legend>
            <Field
              label="Bride's Father"
              value={draft.brideFather}
              onChange={(v) => update('brideFather', v)}
              placeholder="Full name"
            />
            <Field
              label="Bride's Mother"
              value={draft.brideMother}
              onChange={(v) => update('brideMother', v)}
              placeholder="Full name"
            />
            <Field
              label="Grandparents (Optional)"
              value={draft.brideGrandparents}
              onChange={(v) => update('brideGrandparents', v)}
              placeholder="Optional names"
            />
          </fieldset>

          <fieldset className="space-y-3.5 pt-5 border-t border-[#d4af37]/25">
            <legend className="text-xs tracking-[0.2em] uppercase text-[#e8cc72] font-medium">
              Tapkire Family (Groom)
            </legend>
            <Field
              label="Groom's Father"
              value={draft.groomFather}
              onChange={(v) => update('groomFather', v)}
              placeholder="Full name"
            />
            <Field
              label="Groom's Mother"
              value={draft.groomMother}
              onChange={(v) => update('groomMother', v)}
              placeholder="Full name"
            />
            <Field
              label="Grandparents (Optional)"
              value={draft.groomGrandparents}
              onChange={(v) => update('groomGrandparents', v)}
              placeholder="Optional names"
            />
          </fieldset>

          <fieldset className="space-y-3.5 pt-5 border-t border-[#d4af37]/25">
            <legend className="text-xs tracking-[0.2em] uppercase text-[#e8cc72] font-medium">
              Venue Notes (Optional)
            </legend>
            <Field
              label="Parking Information"
              value={draft.parkingInfo}
              onChange={(v) => update('parkingInfo', v)}
              placeholder="e.g. Basement / Valet parking"
            />
            <Field
              label="Nearby Landmark"
              value={draft.nearbyLandmark}
              onChange={(v) => update('nearbyLandmark', v)}
              placeholder="e.g. Near Gajanan Maharaj Mandir"
            />
            <Field
              label="Contact Number"
              value={draft.contactInfo}
              onChange={(v) => update('contactInfo', v)}
              placeholder="e.g. +91 ..."
            />
          </fieldset>

          {detailsError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-400/55 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200 leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{detailsError}</span>
            </div>
          )}

          {detailsSaved && !detailsError && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-emerald-400/45 bg-emerald-950/45 px-3.5 py-2.5 text-xs text-emerald-200 leading-relaxed"
            >
              <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Family details saved permanently for all guests.</span>
            </div>
          )}

          <div className="sticky bottom-0 bg-[#22060d] pt-4 pb-2 border-t border-[#d4af37]/30 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setDetailsSaved(false);
                setDetailsError(null);
                setDraft(DEFAULT_CUSTOM_DETAILS);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#f2e4cc]/70 hover:text-[#e8cc72] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="border border-[#d4af37]/40 px-4 py-2 text-xs tracking-[0.14em] uppercase text-[#f2e4cc] hover:border-[#faf3e6] cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={savingDetails}
                className="border border-[#e8cc72] bg-[#d4af37] px-5 py-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#1b050a] hover:bg-[#e8cc72] cursor-pointer disabled:opacity-60"
              >
                {savingDetails ? 'Saving…' : 'Save Details'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] tracking-[0.12em] text-[#f2e4cc]/80 mb-1">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-[#d4af37]/35 bg-[#180408] px-3 py-2 text-sm text-[#faf3e6] placeholder:text-[#f2e4cc]/35 focus:border-[#e8cc72] focus:outline-none"
      />
    </label>
  );
}
