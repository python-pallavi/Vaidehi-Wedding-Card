import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CustomWeddingDetails,
  DEFAULT_CUSTOM_DETAILS,
  SCENE_NAV,
  loadSharedCustomDetails,
  saveSharedCustomDetails,
} from './data/weddingData';
import { weddingAudio } from './utils/audio';
import {
  AllowedAudioExt,
  DEFAULT_MUSIC_SETTINGS,
  PERMANENT_WEDDING_MUSIC_RECORD,
  UploadedMusicRecord,
  loadActiveMusicRecord,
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

function detectEditMode(): boolean {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).get('edit') === 'true') {
    return true;
  }
  const hash = window.location.hash || '';
  const queryIndex = hash.indexOf('?');
  if (queryIndex !== -1) {
    return new URLSearchParams(hash.slice(queryIndex)).get('edit') === 'true';
  }
  return false;
}

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [activeSceneId, setActiveSceneId] = useState('opening');
  const [ownerPanelOpen, setOwnerPanelOpen] = useState(false);
  const [ownerPanelSection, setOwnerPanelSection] = useState<OwnerEditFocusSection>('music');
  const [uploadPickerToken, setUploadPickerToken] = useState(0);
  const [isSavingMusic, setIsSavingMusic] = useState(false);
  const [musicVolume, setMusicVolume] = useState(DEFAULT_MUSIC_SETTINGS.volume);
  const [musicLoop, setMusicLoop] = useState(DEFAULT_MUSIC_SETTINGS.loop);
  const [isHostMode] = useState(detectEditMode);
  const [musicRecord, setMusicRecord] = useState<UploadedMusicRecord>(
    PERMANENT_WEDDING_MUSIC_RECORD,
  );
  const [customDetails, setCustomDetails] = useState<CustomWeddingDetails>(DEFAULT_CUSTOM_DETAILS);
  const guestPausedRef = useRef(false);

  // Sync live audio play/pause, autoplay-blocked & error state.
  // Never call weddingAudio.stop() in cleanup so re-renders or remounts cannot stop playback.
  useEffect(() => {
    const unsubscribe = weddingAudio.subscribe((snap) => {
      setIsPlaying(snap.playing);
      setAutoplayBlocked(snap.autoplayBlocked);
      setPlaybackError(snap.error);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Load shared family & venue details from server / Cloudflare KV (zero localStorage)
  useEffect(() => {
    let active = true;
    void loadSharedCustomDetails(isHostMode).then((loaded) => {
      if (active) setCustomDetails(loaded);
    });
    return () => {
      active = false;
    };
  }, [isHostMode]);

  // Load permanent owner music configuration & attempt automatic playback once without reloading active music
  useEffect(() => {
    let active = true;
    // Start attempting autoplay immediately on the confirmed single audio source
    if (!guestPausedRef.current) {
      void weddingAudio.tryAutoplay();
    }

    void loadActiveMusicRecord(isHostMode).then((record) => {
      if (!active) return;
      setMusicRecord(record);
      setMusicVolume(record.volume);
      setMusicLoop(record.loop);
      weddingAudio.setVolume(record.volume);
      weddingAudio.setLoop(record.loop);

      if (record.enabled && record.url && !record.fileMissing) {
        // setTrackUrl is a safe no-op if the normalized URL already matches the active track
        weddingAudio.setTrackUrl(record.url, true);
        if (!weddingAudio.isPlaying() && !guestPausedRef.current) {
          void weddingAudio.tryAutoplay();
        }
      } else if (!record.enabled) {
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
      void persistMusicSettings({ volume: next, loop: musicLoop }).then((res) => {
        if (!res.ok && res.error) setPlaybackError(res.error);
      });
    },
    [musicLoop],
  );

  const handleLoopChange = useCallback(
    (next: boolean) => {
      setMusicLoop(next);
      weddingAudio.setLoop(next);
      void persistMusicSettings({ volume: musicVolume, loop: next }).then((res) => {
        if (!res.ok && res.error) setPlaybackError(res.error);
      });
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

  const handleSaveDetails = useCallback(async (next: CustomWeddingDetails) => {
    const saved = await saveSharedCustomDetails(next);
    setCustomDetails(saved);
  }, []);

  const openOwnerPanel = useCallback((section: OwnerEditFocusSection, triggerUpload = false) => {
    setOwnerPanelSection(section);
    setOwnerPanelOpen(true);
    if (triggerUpload) {
      setUploadPickerToken((prev) => prev + 1);
    }
  }, []);

  const hasPlayableMusic = Boolean(musicRecord.enabled && musicRecord.url && !musicRecord.fileMissing);

  return (
    <div className="relative min-h-[100svh] bg-[#1b050a] text-[#faf3e6]">
      {/* Minimal Traditional Ribbon-Cutting & Silk Stage-Curtain Opening */}
      <GrandOpeningOverlay onStartCelebration={handleStartCelebration} />

      {/* Persistent Upper-Right Real-Time IST Countdown */}
      <FloatingCountdownWidget onJumpToDetails={() => scrollToScene('details')} />

      {/* Right-Edge Slide Navigation & Owner Editing Panel (strictly gated to ?edit=true) */}
      <FloatingControls
        isPlaying={isPlaying}
        autoplayBlocked={autoplayBlocked}
        hasMusic={hasPlayableMusic}
        onToggleAudio={handleToggleAudio}
        onOpenCustomizer={() => openOwnerPanel('family')}
        onOpenMusicSettings={() => openOwnerPanel('music')}
        onUploadMusic={() => openOwnerPanel('music', true)}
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
            openPickerToken: uploadPickerToken,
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
