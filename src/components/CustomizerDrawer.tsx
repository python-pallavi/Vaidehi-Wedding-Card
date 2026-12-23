import { useEffect, useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import {
  CustomWeddingDetails,
  DEFAULT_CUSTOM_DETAILS,
} from '../data/weddingData';

export function CustomizerDrawer({
  open,
  details,
  onClose,
  onSave,
}: {
  open: boolean;
  details: CustomWeddingDetails;
  onClose: () => void;
  onSave: (next: CustomWeddingDetails) => void;
}) {
  const [draft, setDraft] = useState<CustomWeddingDetails>(details);

  useEffect(() => {
    setDraft(details);
  }, [details, open]);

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
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Update family and venue details"
      onClick={onClose}
    >
      <div
        className="relative h-full w-full max-w-md overflow-y-auto border-l border-[#d4af37]/45 bg-[#22060d] text-[#faf3e6] shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#d4af37]/25">
          <div>
            <p className="font-marathi text-sm text-[#e8cc72]">
              परिवार आणि स्थळ माहिती
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#faf3e6]">
              Family Details
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close family details panel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/45 text-[#e8cc72] hover:border-[#faf3e6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-7">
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

          <div className="sticky bottom-0 bg-[#22060d] pt-4 pb-2 border-t border-[#d4af37]/30 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setDraft(DEFAULT_CUSTOM_DETAILS)}
              className="inline-flex items-center gap-1.5 text-xs text-[#f2e4cc]/70 hover:text-[#e8cc72] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="border border-[#d4af37]/40 px-4 py-2 text-xs tracking-[0.14em] uppercase text-[#f2e4cc] hover:border-[#faf3e6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="border border-[#e8cc72] bg-[#d4af37] px-5 py-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#1b050a] hover:bg-[#e8cc72] cursor-pointer"
              >
                Save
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
