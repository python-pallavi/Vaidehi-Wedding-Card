import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CustomWeddingDetails,
  SCENE_NAV,
  loadCustomDetails,
  saveCustomDetails,
} from './data/weddingData';
import { weddingAudio } from './utils/audio';
import {
  AllowedAudioExt,
  UploadedMusicRecord,
  loadActiveMusicRecord,
  loadLocalMusicSettings,
  persistMusicSettings,
  removeUploadedWeddingMusic,
  saveUploadedWeddingMusic,
} from './utils/musicStorage';
import { FloatingControls, FloatingCountdownWidget } from './components/FloatingWidgets';
import { SceneOpening } from './components/SceneOpening';
import { SceneWeddingDetails } from './components/SceneWeddingDetails';
import { SceneVenue } from './components/SceneVenue';
import { SceneFamilies } from './components/SceneFamilies';
import { SceneRitualSlides } from './components/SceneRitualSlides';
import { SceneClosing } from './components/SceneClosing';
import { CustomizerDrawer, OwnerEditFocusSection } from './components/CustomizerDrawer';
import { GrandOpeningOverlay } from './components/GrandOpeningOverlay';

const INITIAL_LOCAL_MUSIC = loadLocalMusicSettings();

const EMPTY_MUSIC_RECORD: UploadedMusicRecord = {
  enabled: false,
  fileName: null,
  ext: null,
  mimeType: null,
  size: null,
  url: null,
  volume: INITIAL_LOCAL_MUSIC.volume,
  loop: INITIAL_LOCAL_MUSIC.loop,
  source: 'default',
  fileMissing: false,
};

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [activeSceneId, setActiveSceneId] = useState('opening');
  const [ownerPanelOpen, setOwnerPanelOpen] = useState(false);
  const [ownerPanelSection, setOwnerPanelSection] = useState<OwnerEditFocusSection>('family');
  const [isSavingMusic, setIsSavingMusic] = useState(false);
  const [musicVolume, setMusicVolume] = useState(INITIAL_LOCAL_MUSIC.volume);
  const [musicLoop, setMusicLoop] = useState(INITIAL_LOCAL_MUSIC.loop);
  const [isHostMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('edit') === 'true';
  });
  const [musicRecord, setMusicRecord] = useState<UploadedMusicRecord>(EMPTY_MUSIC_RECORD);
  const guestPausedRef = useRef(false);

  const [customDetails, setCustomDetails] = useState<CustomWeddingDetails>(() =>
    loadCustomDetails(),
  );

  // Sync live audio play/pause, autoplay-blocked & error state
  useEffect(() => {
    const unsubscribe = weddingAudio.subscribe((snap) => {
      setIsPlaying(snap.playing);
      setAutoplayBlocked(snap.autoplayBlocked);
      setPlaybackError(snap.error);
    });
    return () => {
      unsubscribe();
      weddingAudio.stop();
    };
  }, []);

  // Load permanent owner music configuration & attempt automatic playback
  useEffect(() => {
    let active = true;
    void loadActiveMusicRecord(isHostMode).then((record) => {
      if (!active) return;
      setMusicRecord(record);
      setMusicVolume(record.volume);
      setMusicLoop(record.loop);
      weddingAudio.setVolume(record.volume);
      weddingAudio.setLoop(record.loop);

      if (record.enabled && record.url && !record.fileMissing) {
        weddingAudio.setTrackUrl(record.url, false);
        if (!guestPausedRef.current) {
          void weddingAudio.tryAutoplay();
        }
      } else {
        weddingAudio.setTrackUrl(null, false);
      }
    });

    return () => {
      active = false;
    };
  }, [isHostMode]);

  // When a browser blocks autoplay, unlock playback automatically on the visitor's first interaction
  useEffect(() => {
    if (
      !autoplayBlocked ||
      isPlaying ||
      !musicRecord.enabled ||
      !musicRecord.url ||
      musicRecord.fileMissing ||
      guestPausedRef.current
    ) {
      return undefined;
    }

    const unlock = () => {
      if (guestPausedRef.current) return;
      weddingAudio.start();
    };

    window.addEventListener('pointerdown', unlock, { once: true, capture: true });
    window.addEventListener('keydown', unlock, { once: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
    };
  }, [autoplayBlocked, isPlaying, musicRecord.enabled, musicRecord.url, musicRecord.fileMissing]);

  // Track active slide for the right-edge progress rail
  useEffect(() => {
    const sections = SCENE_NAV.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSceneId(visible[0].target.id);
        }
      },
      { threshold: [0.25, 0.5, 0.75] },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToScene = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (weddingAudio.isPlaying()) {
      guestPausedRef.current = true;
      weddingAudio.stop();
    } else {
      guestPausedRef.current = false;
      weddingAudio.start();
    }
  }, []);

  const handleStartCelebration = useCallback(() => {
    if (!guestPausedRef.current && musicRecord.enabled && musicRecord.url && !musicRecord.fileMissing) {
      weddingAudio.start();
    }
  }, [musicRecord.enabled, musicRecord.url, musicRecord.fileMissing]);

  const handleVolumeChange = useCallback(
    (next: number) => {
      setMusicVolume(next);
      weddingAudio.setVolume(next);
      void persistMusicSettings({ volume: next, loop: musicLoop });
    },
    [musicLoop],
  );

  const handleLoopChange = useCallback(
    (next: boolean) => {
      setMusicLoop(next);
      weddingAudio.setLoop(next);
      void persistMusicSettings({ volume: musicVolume, loop: next });
    },
    [musicVolume],
  );

  const handleApplyUpload = useCallback(
    async (file: File, ext: AllowedAudioExt, mimeType: string) => {
      setIsSavingMusic(true);
      try {
        const record = await saveUploadedWeddingMusic(file, ext, mimeType, {
          volume: musicVolume,
          loop: musicLoop,
        });
        guestPausedRef.current = false;
        setMusicRecord(record);
        weddingAudio.setVolume(record.volume);
        weddingAudio.setLoop(record.loop);
        weddingAudio.setTrackUrl(record.url, false);
      } finally {
        setIsSavingMusic(false);
      }
    },
    [musicVolume, musicLoop],
  );

  const handleRemoveUpload = useCallback(async () => {
    setIsSavingMusic(true);
    try {
      const next = await removeUploadedWeddingMusic({
        volume: musicVolume,
        loop: musicLoop,
      });
      setMusicRecord(next);
      weddingAudio.setTrackUrl(null, false);
    } finally {
      setIsSavingMusic(false);
    }
  }, [musicVolume, musicLoop]);

  const handleSaveDetails = useCallback((next: CustomWeddingDetails) => {
    setCustomDetails(next);
    saveCustomDetails(next);
  }, []);

  const openOwnerPanel = useCallback((section: OwnerEditFocusSection) => {
    setOwnerPanelSection(section);
    setOwnerPanelOpen(true);
  }, []);

  const hasPlayableMusic = Boolean(musicRecord.enabled && musicRecord.url && !musicRecord.fileMissing);

  return (
    <div className="relative min-h-[100svh] bg-[#1b050a] text-[#faf3e6]">
      {/* Minimal Traditional Ribbon-Cutting & Silk Stage-Curtain Opening */}
      <GrandOpeningOverlay onStartCelebration={handleStartCelebration} />

      {/* Persistent Upper-Right Real-Time IST Countdown */}
      <FloatingCountdownWidget onJumpToDetails={() => scrollToScene('details')} />

      {/* Right-Edge Slide Navigation & Audio Toggle (edit buttons hidden from public view) */}
      <FloatingControls
        isPlaying={isPlaying}
        autoplayBlocked={autoplayBlocked}
        hasMusic={hasPlayableMusic}
        onToggleAudio={handleToggleAudio}
        onOpenCustomizer={() => openOwnerPanel('family')}
        onOpenMusicSettings={() => openOwnerPanel('music')}
        activeSceneId={activeSceneId}
        onNavigateScene={scrollToScene}
        showHostControls={isHostMode}
      />

      <main>
        {/* Slide 1: Opening — Couple Photograph + Open-Eyes Shri Ganesh */}
        <SceneOpening />

        {/* Slide 2: Wedding Details — Date, Day, Muhurat & Venue together */}
        <SceneWeddingDetails />

        {/* Slide 3: Google Maps — Interactive Venue Map & Directions */}
        <SceneVenue customDetails={customDetails} />

        {/* Slide 4: Parents & Family */}
        <SceneFamilies customDetails={customDetails} />

        {/* Slide 5: All Four Maharashtrian Wedding Traditions Together */}
        <SceneRitualSlides />

        {/* Slide 6: Graceful Closing Blessing & Farewell */}
        <SceneClosing />
      </main>

      {isHostMode && (
        <CustomizerDrawer
          open={ownerPanelOpen}
          initialSection={ownerPanelSection}
          details={customDetails}
          musicProps={{
            musicRecord,
            isPlaying,
            volume: musicVolume,
            loop: musicLoop,
            isSaving: isSavingMusic,
            playbackError,
            onTogglePlay: handleToggleAudio,
            onVolumeChange: handleVolumeChange,
            onLoopChange: handleLoopChange,
            onApplyUpload: handleApplyUpload,
            onRemoveUpload: handleRemoveUpload,
          }}
          onClose={() => setOwnerPanelOpen(false)}
          onSave={handleSaveDetails}
        />
      )}
    </div>
  );
}
