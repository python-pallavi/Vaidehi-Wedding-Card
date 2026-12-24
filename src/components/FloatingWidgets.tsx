import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Settings2, Music2, Upload } from 'lucide-react';
import { CONFIRMED_WEDDING, SCENE_NAV } from '../data/weddingData';
import {
  formatCountdownDays,
  formatTwoDigits,
  getCountdownParts,
} from '../utils/countdown';

export function useWeddingCountdown() {
  const [parts, setParts] = useState(() => getCountdownParts(Date.now()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setParts(getCountdownParts(Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return parts;
}

export function FloatingCountdownWidget({
  onJumpToDetails,
}: {
  onJumpToDetails: () => void;
}) {
  const countdown = useWeddingCountdown();

  return (
    <aside
      aria-label="Wedding countdown"
      className="no-print fixed top-3 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:top-5 sm:right-5 z-40 max-w-[calc(100vw-1.5rem)]"
    >
      <button
        type="button"
        onClick={onJumpToDetails}
        className="group block text-left rounded-lg border border-[#d4af37]/55 bg-[#26070e]/90 backdrop-blur-md px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.8),0_0_24px_rgba(212,175,55,0.16)] transition-all duration-200 hover:border-[#e8cc72] hover:bg-[#310912]/94 cursor-pointer"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-[11px] sm:text-xs tracking-[0.18em] uppercase text-[#e8cc72] whitespace-nowrap">
            Vaidehi <span className="text-[#e11d48] mx-0.5">&#9829;</span> Aniruddha
          </span>
          <span className="hidden sm:inline text-[10px] tracking-[0.16em] uppercase text-[#f2e4cc]/70 whitespace-nowrap">
            27 Jan 2027
          </span>
        </div>

        {countdown.isComplete ? (
          <p className="mt-1 font-marathi text-xs sm:text-sm text-[#faf3e6] whitespace-nowrap">
            शुभ विवाह सोहळा संपन्न!
          </p>
        ) : (
          <div className="mt-1 flex items-baseline gap-2 sm:gap-2.5 tabular-nums">
            <div className="flex items-baseline gap-0.5">
              <span className="font-editorial text-sm sm:text-lg leading-none text-[#faf3e6]">
                {formatCountdownDays(countdown.days)}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#d4af37]/85">d</span>
            </div>
            <span className="text-[#d4af37]/40 text-xs" aria-hidden="true">·</span>
            <div className="flex items-baseline gap-0.5">
              <span className="font-editorial text-sm sm:text-lg leading-none text-[#faf3e6]">
                {formatTwoDigits(countdown.hours)}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#d4af37]/85">h</span>
            </div>
            <span className="text-[#d4af37]/40 text-xs" aria-hidden="true">·</span>
            <div className="flex items-baseline gap-0.5">
              <span className="font-editorial text-sm sm:text-lg leading-none text-[#faf3e6]">
                {formatTwoDigits(countdown.minutes)}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#d4af37]/85">m</span>
            </div>
            <span className="text-[#d4af37]/40 text-xs" aria-hidden="true">·</span>
            <div className="flex items-baseline gap-0.5">
              <span className="font-editorial text-sm sm:text-lg leading-none text-[#e8cc72]">
                {formatTwoDigits(countdown.seconds)}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#d4af37]/85">s</span>
            </div>
          </div>
        )}
      </button>
    </aside>
  );
}

export function FloatingControls({
  isPlaying,
  autoplayBlocked = false,
  hasMusic = true,
  onToggleAudio,
  onOpenCustomizer,
  onOpenMusicSettings,
  onUploadMusic,
  activeSceneId,
  onNavigateScene,
  showHostControls = false,
}: {
  isPlaying: boolean;
  autoplayBlocked?: boolean;
  hasMusic?: boolean;
  onToggleAudio: () => void;
  onOpenCustomizer: () => void;
  onOpenMusicSettings: () => void;
  onUploadMusic: () => void;
  activeSceneId: string;
  onNavigateScene: (id: string) => void;
  showHostControls?: boolean;
}) {
  const activeItem = SCENE_NAV.find((s) => s.id === activeSceneId);
  const isLightScene = Boolean(activeItem?.isLight);

  return (
    <>
      <nav
        aria-label="Invitation slides"
        className="no-print hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
      >
        {SCENE_NAV.map((scene) => {
          const active = activeSceneId === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onNavigateScene(scene.id)}
              aria-label={`Jump to ${scene.label}`}
              aria-current={active ? 'true' : undefined}
              className="group flex items-center gap-2.5 cursor-pointer py-0.5"
            >
              <span
                className={`text-[10px] font-medium tracking-[0.16em] uppercase transition-all duration-200 whitespace-nowrap ${
                  active
                    ? isLightScene
                      ? 'opacity-100 text-[#2a0810]'
                      : 'opacity-100 text-[#e8cc72]'
                    : isLightScene
                      ? 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-[#4f212b]'
                      : 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-[#f2e4cc]/85'
                }`}
              >
                {scene.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-200 ${
                  active
                    ? isLightScene
                      ? 'w-5 h-1.5 bg-[#2a0810] shadow-sm'
                      : 'w-5 h-1.5 bg-[#e8cc72] shadow-[0_0_10px_rgba(232,204,114,0.7)]'
                    : isLightScene
                      ? 'w-1.5 h-1.5 bg-[#8e1e48]/45 group-hover:bg-[#2a0810]'
                      : 'w-1.5 h-1.5 bg-[#d4af37]/45 group-hover:bg-[#e8cc72]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      <div className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]">
        {hasMusic && autoplayBlocked && !isPlaying && (
          <button
            type="button"
            onClick={onToggleAudio}
            className="flex items-center gap-2 rounded-full border border-[#f6e08e]/85 bg-[#2a0710]/94 backdrop-blur-md px-3.5 py-2 text-[11px] font-medium tracking-[0.06em] text-[#fae49d] shadow-[0_10px_28px_-6px_rgba(0,0,0,0.85)] hover:bg-[#3a0c16] transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#f6e08e] shrink-0" aria-hidden="true" />
            <span>Tap to enable music</span>
          </button>
        )}

        {showHostControls && (
          <div
            role="region"
            aria-label="Owner editing controls"
            className="rounded-2xl border border-[#e8cc72]/60 bg-[#24070e]/95 backdrop-blur-md p-2.5 shadow-[0_14px_40px_-10px_rgba(0,0,0,0.88)]"
          >
            <div className="flex items-center justify-between gap-2 px-1 pb-2 mb-2 border-b border-[#d4af37]/25">
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#e8cc72]">
                Owner Edit Mode
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onOpenMusicSettings}
                aria-label="Change wedding music"
                className="flex items-center gap-1.5 h-9 px-3 rounded-full border border-[#d4af37]/50 bg-[#1a0409]/90 text-[#f2e4cc] text-xs tracking-wide hover:border-[#e8cc72] hover:text-[#e8cc72] transition-colors cursor-pointer"
              >
                <Music2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Change Music</span>
              </button>

              <button
                type="button"
                onClick={onUploadMusic}
                aria-label="Upload wedding music"
                className="flex items-center gap-1.5 h-9 px-3 rounded-full border border-[#f6e08e] bg-gradient-to-r from-[#8f6412] via-[#d8ad3b] to-[#8f6412] text-[#24050b] text-xs font-semibold tracking-wide hover:brightness-110 transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Upload Music</span>
              </button>

              <button
                type="button"
                onClick={onOpenCustomizer}
                aria-label="Update family and venue details"
                className="flex items-center gap-1.5 h-9 px-3 rounded-full border border-[#d4af37]/50 bg-[#1a0409]/90 text-[#f2e4cc] text-xs tracking-wide hover:border-[#e8cc72] hover:text-[#e8cc72] transition-colors cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Family Details</span>
              </button>
            </div>
          </div>
        )}

        {hasMusic && (
          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={isPlaying ? 'Pause wedding music' : 'Play wedding music'}
            aria-pressed={isPlaying}
            className="flex items-center justify-center gap-2 h-10 sm:h-11 px-3.5 rounded-full border border-[#d4af37]/65 bg-[#24070e]/92 backdrop-blur-md text-[#e8cc72] text-xs tracking-wide hover:bg-[#3a0c16] hover:border-[#f3d985] transition-colors cursor-pointer shadow-[0_10px_28px_-6px_rgba(0,0,0,0.85)]"
          >
            {isPlaying ? (
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="whitespace-nowrap">
              {isPlaying ? 'Pause Music' : 'Play Music'}
            </span>
          </button>
        )}
      </div>

      <span className="sr-only">
        {CONFIRMED_WEDDING.brideFull} and {CONFIRMED_WEDDING.groomFull}
      </span>
    </>
  );
}
