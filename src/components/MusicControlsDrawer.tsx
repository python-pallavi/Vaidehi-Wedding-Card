import { useEffect, useRef, useState } from 'react';
import {
  Music2,
  Pause,
  Play,
  Repeat,
  Trash2,
  Upload,
  RefreshCw,
  Volume2,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  AllowedAudioExt,
  UploadedMusicRecord,
  formatFileSize,
  validateAudioFile,
} from '../utils/musicStorage';

interface PendingUpload {
  file: File;
  ext: AllowedAudioExt;
  mimeType: string;
  previewUrl: string;
}

export interface ManageMusicSectionProps {
  active: boolean;
  openPickerToken?: number;
  musicRecord: UploadedMusicRecord;
  isPlaying: boolean;
  volume: number;
  loop: boolean;
  isSaving: boolean;
  playbackError: string | null;
  onTogglePlay: () => void;
  onVolumeChange: (next: number) => void;
  onLoopChange: (next: boolean) => void;
  onApplyUpload: (file: File, ext: AllowedAudioExt, mimeType: string) => Promise<void>;
  onRemoveUpload: () => Promise<void>;
}

export function ManageMusicSection({
  active,
  openPickerToken = 0,
  musicRecord,
  isPlaying,
  volume,
  loop,
  isSaving,
  playbackError,
  onTogglePlay,
  onVolumeChange,
  onLoopChange,
  onApplyUpload,
  onRemoveUpload,
}: ManageMusicSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewAudioRef = useRef<HTMLAudioElement>(null);
  const lastTokenRef = useRef(0);

  const [pending, setPending] = useState<PendingUpload | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pending?.previewUrl) {
        URL.revokeObjectURL(pending.previewUrl);
      }
    };
  }, [pending]);

  useEffect(() => {
    if (!active) {
      setError(null);
      setFeedback(null);
      setPreviewPlaying(false);
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
    }
  }, [active]);

  useEffect(() => {
    if (active && openPickerToken > 0 && openPickerToken !== lastTokenRef.current) {
      lastTokenRef.current = openPickerToken;
      const timer = window.setTimeout(() => {
        fileInputRef.current?.click();
      }, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [active, openPickerToken]);

  const clearPending = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }
    setPreviewPlaying(false);
    setPending((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setFeedback(null);
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    const result = validateAudioFile(file);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    if (isPlaying) {
      onTogglePlay();
    }

    clearPending();
    const previewUrl = URL.createObjectURL(file);
    setPending({
      file,
      ext: result.ext,
      mimeType: result.mimeType,
      previewUrl,
    });
  };

  const handleTogglePreview = () => {
    const el = previewAudioRef.current;
    if (!el) return;
    if (previewPlaying) {
      el.pause();
      setPreviewPlaying(false);
    } else {
      el.volume = volume;
      el.play()
        .then(() => setPreviewPlaying(true))
        .catch(() => setError('Could not preview this audio file in your browser.'));
    }
  };

  const handleApplyPending = async () => {
    if (!pending || isSaving) return;
    setError(null);
    setFeedback(null);
    try {
      await onApplyUpload(pending.file, pending.ext, pending.mimeType);
      clearPending();
      setFeedback('Saved permanently to shared storage and ready for all guests.');
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save your audio file permanently. Please try again.';
      setError(msg);
    }
  };

  const handleRemove = async () => {
    if (isSaving) return;
    setError(null);
    setFeedback(null);
    clearPending();
    try {
      await onRemoveUpload();
      setFeedback(
        'Uploaded music removed permanently. No background music will play until you upload a new file.',
      );
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not remove the uploaded music permanently.';
      setError(msg);
    }
  };

  const hasSavedTrack = Boolean(musicRecord.enabled && musicRecord.fileName);
  const missingSavedFile = Boolean(musicRecord.enabled && musicRecord.fileMissing);
  const activeError =
    error ||
    (missingSavedFile
      ? `The previously saved file "${musicRecord.fileName ?? 'audio'}" is missing from permanent storage. Please upload your audio file again.`
      : playbackError);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-marathi text-xs text-[#e8cc72]">संगीताची व्यवस्था</p>
          <h3 className="text-xs tracking-[0.2em] uppercase text-[#e8cc72] font-semibold mt-0.5">
            Change &amp; Upload Music
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#f2e4cc]/78">
            Upload one permanent background track (MP3, WAV, or M4A) for all wedding guests. Guests
            can only play or pause it.
          </p>
        </div>
      </div>

      {/* Hidden file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".mp3,.wav,.m4a,.aac,audio/mpeg,audio/wav,audio/mp4,audio/aac,audio/x-m4a"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload wedding music audio file"
      />

      {/* Current Track Status & Actions Card */}
      <div className="rounded-lg border border-[#d4af37]/45 bg-[#2d0912]/80 p-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e8cc72]/60 bg-[#3d0e1a] text-[#f3d985]">
            <Music2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#e8cc72]/85">
              {hasSavedTrack
                ? missingSavedFile
                  ? 'Missing Audio File'
                  : 'Uploaded Soundtrack'
                : 'No Music Uploaded'}
            </p>
            <p className="text-sm font-medium text-[#faf3e6] truncate">
              {hasSavedTrack ? musicRecord.fileName : 'No permanent track selected yet'}
            </p>
            {hasSavedTrack && !missingSavedFile && (
              <p className="text-[11px] text-[#f2e4cc]/65">
                {musicRecord.size ? `${formatFileSize(musicRecord.size)} · ` : ''}
                Saved permanently for all guests
              </p>
            )}
          </div>
        </div>

        {/* Primary Action Buttons: Preview / Change Music / Upload Music / Remove */}
        <div className="flex flex-wrap items-center gap-2">
          {hasSavedTrack && !missingSavedFile && (
            <button
              type="button"
              onClick={onTogglePlay}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#f6e08e] bg-gradient-to-r from-[#8f6412] via-[#d8ad3b] to-[#8f6412] px-4 py-2 text-xs font-semibold tracking-[0.08em] uppercase text-[#24050b] hover:brightness-110 transition cursor-pointer disabled:opacity-50"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Stop Preview</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSaving}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-[0.08em] uppercase transition cursor-pointer disabled:opacity-50 ${
              hasSavedTrack && !missingSavedFile
                ? 'border border-[#e8cc72]/65 bg-[#1e050a] text-[#fae49d] hover:border-[#fff0b3]'
                : 'border border-[#f6e08e] bg-gradient-to-r from-[#8f6412] via-[#d8ad3b] to-[#8f6412] text-[#24050b] hover:brightness-110'
            }`}
          >
            {hasSavedTrack ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Change Music</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload Music</span>
              </>
            )}
          </button>

          {hasSavedTrack && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#f2e4cc]/35 px-3.5 py-2 text-xs text-[#f2e4cc]/85 hover:border-rose-400 hover:text-rose-200 transition cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          )}
        </div>

        <p className="text-[11px] text-[#f2e4cc]/60">
          Accepted formats: MP3, WAV, or M4A · Max 20 MB
        </p>

        {/* Volume & Loop Controls */}
        <div className="pt-3 border-t border-[#d4af37]/20 space-y-3">
          <label className="block">
            <div className="flex items-center justify-between text-xs text-[#f2e4cc]/85 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-[#e8cc72]" aria-hidden="true" />
                Volume
              </span>
              <span className="tabular-nums text-[#e8cc72]">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
              aria-label="Background music volume"
              className="w-full accent-[#e8cc72] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
            <span className="inline-flex items-center gap-2 text-xs text-[#f2e4cc]/90">
              <Repeat className="w-3.5 h-3.5 text-[#e8cc72]" aria-hidden="true" />
              Loop continuously across all slides
            </span>
            <input
              type="checkbox"
              checked={loop}
              onChange={(e) => onLoopChange(e.target.checked)}
              className="h-4 w-4 accent-[#e8cc72] cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Selected File Preview Before Permanent Save */}
      {pending && (
        <div className="rounded-lg border border-[#e8cc72]/70 bg-[#310a14] p-4 space-y-3">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#f3d985]">
              Ready to Save Permanently
            </p>
            <p className="mt-0.5 text-sm font-medium text-[#faf3e6] truncate">
              {pending.file.name}
            </p>
            <p className="text-[11px] text-[#f2e4cc]/70">
              {formatFileSize(pending.file.size)} · {pending.ext.toUpperCase()}
            </p>
          </div>

          <audio
            ref={previewAudioRef}
            src={pending.previewUrl}
            onEnded={() => setPreviewPlaying(false)}
            preload="metadata"
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePreview}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e8cc72]/70 bg-[#1e050a] px-3.5 py-2 text-xs text-[#fae49d] hover:border-[#fff0b3] cursor-pointer"
            >
              {previewPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Stop Preview</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleApplyPending}
              disabled={isSaving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e8cc72] bg-[#d4af37] px-4 py-2 text-xs font-semibold tracking-[0.08em] text-[#1b050a] hover:bg-[#e8cc72] cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isSaving ? 'Saving…' : 'Save Permanently'}</span>
            </button>

            <button
              type="button"
              onClick={clearPending}
              disabled={isSaving}
              className="rounded-full border border-[#f2e4cc]/30 px-3 py-2 text-xs text-[#f2e4cc]/80 hover:border-[#faf3e6] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Owner-Only Error or Confirmation Messages */}
      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-400/55 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200 leading-relaxed"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      {feedback && !activeError && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-emerald-400/45 bg-emerald-950/45 px-3.5 py-2.5 text-xs text-emerald-200 leading-relaxed"
        >
          <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
}

export function MusicControlsDrawer({
  open,
  onClose,
  ...sectionProps
}: Omit<ManageMusicSectionProps, 'active'> & {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Manage wedding music"
      onClick={onClose}
    >
      <div
        className="relative h-full w-full max-w-md overflow-y-auto border-l border-[#d4af37]/45 bg-[#22060d] text-[#faf3e6] shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#d4af37]/25">
          <div>
            <p className="font-marathi text-sm text-[#e8cc72]">संगीताची व्यवस्था</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#faf3e6]">
              Manage Music
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close music controls"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/45 text-[#e8cc72] hover:border-[#faf3e6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6">
          <ManageMusicSection active={open} {...sectionProps} />
        </div>
      </div>
    </div>
  );
}
