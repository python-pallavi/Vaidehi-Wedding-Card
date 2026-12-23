import { useEffect, useRef, useState } from 'react';
import {
  Music2,
  Pause,
  Play,
  Repeat,
  Trash2,
  Upload,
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

export function MusicControlsDrawer({
  open,
  musicRecord,
  isPlaying,
  volume,
  loop,
  isSaving,
  onClose,
  onTogglePlay,
  onVolumeChange,
  onLoopChange,
  onApplyUpload,
  onRemoveUpload,
}: {
  open: boolean;
  musicRecord: UploadedMusicRecord;
  isPlaying: boolean;
  volume: number;
  loop: boolean;
  isSaving: boolean;
  onClose: () => void;
  onTogglePlay: () => void;
  onVolumeChange: (next: number) => void;
  onLoopChange: (next: boolean) => void;
  onApplyUpload: (file: File, ext: AllowedAudioExt, mimeType: string) => Promise<void>;
  onRemoveUpload: () => Promise<void>;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewAudioRef = useRef<HTMLAudioElement>(null);

  const [pending, setPending] = useState<PendingUpload | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (pending?.previewUrl) {
        URL.revokeObjectURL(pending.previewUrl);
      }
    };
  }, [pending]);

  useEffect(() => {
    if (!open) {
      setError(null);
      setFeedback(null);
      setPreviewPlaying(false);
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
    }
  }, [open]);

  if (!open) return null;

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

    // Pause background music if running so user can cleanly preview the new file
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
    try {
      await onApplyUpload(pending.file, pending.ext, pending.mimeType);
      clearPending();
      setFeedback('Your wedding music is saved and ready for the invitation.');
    } catch {
      setError('Could not save your audio file. Please try again.');
    }
  };

  const handleRemove = async () => {
    if (isSaving) return;
    setError(null);
    clearPending();
    await onRemoveUpload();
    setFeedback('Uploaded music removed. Reverted to the traditional instrumental.');
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Wedding music controls"
      onClick={onClose}
    >
      <div
        className="relative h-full w-full max-w-md overflow-y-auto border-l border-[#d4af37]/45 bg-[#22060d] text-[#faf3e6] shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#d4af37]/25">
          <div>
            <p className="font-marathi text-sm text-[#e8cc72]">संगीताची व्यवस्था</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#faf3e6]">
              Wedding Music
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

        <div className="mt-6 space-y-6">
          {/* Active Soundtrack Card */}
          <div className="rounded-lg border border-[#d4af37]/40 bg-[#2d0912]/80 p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e8cc72]/60 bg-[#3d0e1a] text-[#f3d985]">
                <Music2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] tracking-[0.18em] uppercase text-[#e8cc72]/85">
                  {musicRecord.enabled ? 'Active Soundtrack' : 'Default Soundtrack'}
                </p>
                <p className="text-sm font-medium text-[#faf3e6] truncate">
                  {musicRecord.enabled
                    ? musicRecord.fileName
                    : 'Traditional Instrumental Ensemble'}
                </p>
                {musicRecord.enabled && (
                  <p className="text-[11px] text-[#f2e4cc]/65">
                    {musicRecord.size ? `${formatFileSize(musicRecord.size)} · ` : ''}
                    {musicRecord.source === 'project'
                      ? 'Saved with invitation for guests'
                      : 'Saved in this browser'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onTogglePlay}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#f6e08e] bg-gradient-to-r from-[#8f6412] via-[#d8ad3b] to-[#8f6412] px-4 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#24050b] hover:brightness-110 active:scale-[0.99] transition cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    <span>Pause Music</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Play Music</span>
                  </>
                )}
              </button>

              {musicRecord.enabled && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isSaving}
                  aria-label="Remove uploaded music"
                  className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-[#f2e4cc]/30 text-[#f2e4cc]/80 hover:border-rose-400 hover:text-rose-300 transition cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Volume & Loop Controls */}
            <div className="pt-3 border-t border-[#d4af37]/20 space-y-3.5">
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

          {/* Upload Your Music Section */}
          <div className="space-y-3.5">
            <div>
              <h3 className="text-xs tracking-[0.2em] uppercase text-[#e8cc72] font-medium">
                Upload Your Music
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#f2e4cc]/78">
                Choose your own MP3, WAV, M4A, or AAC track (up to 20 MB). Background volume lowers automatically whenever ritual sound effects play.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.wav,.m4a,.aac,audio/mpeg,audio/wav,audio/mp4,audio/aac,audio/x-m4a"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload wedding music audio file"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSaving}
              className="w-full flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#e8cc72]/60 bg-[#1a0409]/70 px-5 py-6 text-center hover:border-[#fff0b3] hover:bg-[#2a0710]/70 transition cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-5 h-5 text-[#f3d985]" aria-hidden="true" />
              <span className="text-sm font-medium text-[#faf3e6]">
                {musicRecord.enabled ? 'Replace Uploaded Music' : 'Upload Your Music'}
              </span>
              <span className="text-[11px] text-[#f2e4cc]/65">
                MP3, WAV, M4A or AAC · Max 20 MB
              </span>
            </button>

            {/* Preview Box before Applying */}
            {pending && (
              <div className="rounded-lg border border-[#e8cc72]/65 bg-[#310a14] p-4 space-y-3">
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#f3d985]">
                    Preview Before Saving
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
                    <span>{isSaving ? 'Saving…' : 'Use This Music'}</span>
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

            {/* Inline Error or Success Messages */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-400/50 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {feedback && !error && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-emerald-400/45 bg-emerald-950/45 px-3.5 py-2.5 text-xs text-emerald-200"
              >
                <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{feedback}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
