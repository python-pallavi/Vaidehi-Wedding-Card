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
import { CustomizerDrawer } from './components/CustomizerDrawer';
import { MusicControlsDrawer } from './components/MusicControlsDrawer';
import { GrandOpeningOverlay } from './components/GrandOpeningOverlay';

const INITIAL_LOCAL_MUSIC = loadLocalMusicSettings();

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSceneId, setActiveSceneId] = useState('opening');
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [musicDrawerOpen, setMusicDrawerOpen] = useState(false);
  const [isSavingMusic, setIsSavingMusic] = useState(false);
  const [musicVolume, setMusicVolume] = useState(INITIAL_LOCAL_MUSIC.volume);
  const [musicLoop, setMusicLoop] = useState(INITIAL_LOCAL_MUSIC.loop);
  const [musicRecord, setMusicRecord] = useState<UploadedMusicRecord>({
    enabled: false,
    fileName: null,
    ext: null,
    mimeType: null,
    size: null,
    url: null,
    volume: INITIAL_LOCAL_MUSIC.volume,
    loop: INITIAL_LOCAL_MUSIC.loop,
    source: 'default',
  });
  const ownedObjectUrlRef = useRef<string | null>(null);

  const [customDetails, setCustomDetails] = useState<CustomWeddingDetails>(() =>
    loadCustomDetails(),
  );

  // Sync live audio play/pause status
  useEffect(() => {
    const unsubscribe = weddingAudio.subscribe((playing) => {
      setIsPlaying(playing);
    });
    return () => {
      unsubscribe();
      weddingAudio.stop();
    };
  }, []);

  // Load saved/published uploaded wedding music on startup
  useEffect(() => {
    let active = true;
    void loadActiveMusicRecord().then(({ record, objectUrlToRevoke }) => {
      if (!active) {
        if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
        return;
      }
      if (ownedObjectUrlRef.current && ownedObjectUrlRef.current !== objectUrlToRevoke) {
        URL.revokeObjectURL(ownedObjectUrlRef.current);
      }
      ownedObjectUrlRef.current = objectUrlToRevoke;
      setMusicRecord(record);
      setMusicVolume(record.volume);
      setMusicLoop(record.loop);
      weddingAudio.setVolume(record.volume);
      weddingAudio.setLoop(record.loop);
      weddingAudio.setCustomTrack(record.enabled ? record.url : null, false);
    });

    return () => {
      active = false;
      if (ownedObjectUrlRef.current) {
        URL.revokeObjectURL(ownedObjectUrlRef.current);
        ownedObjectUrlRef.current = null;
      }
    };
  }, []);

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
    weddingAudio.toggle();
  }, []);

  const handleStartCelebration = useCallback(() => {
    weddingAudio.start();
  }, []);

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
        const { record, objectUrlToRevoke } = await saveUploadedWeddingMusic(
          file,
          ext,
          mimeType,
          { volume: musicVolume, loop: musicLoop },
        );
        if (ownedObjectUrlRef.current && ownedObjectUrlRef.current !== objectUrlToRevoke) {
          URL.revokeObjectURL(ownedObjectUrlRef.current);
        }
        ownedObjectUrlRef.current = objectUrlToRevoke;
        setMusicRecord(record);
        weddingAudio.setVolume(record.volume);
        weddingAudio.setLoop(record.loop);
        weddingAudio.setCustomTrack(record.url, true);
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
      if (ownedObjectUrlRef.current) {
        URL.revokeObjectURL(ownedObjectUrlRef.current);
        ownedObjectUrlRef.current = null;
      }
      setMusicRecord(next);
      weddingAudio.setCustomTrack(null, false);
    } finally {
      setIsSavingMusic(false);
    }
  }, [musicVolume, musicLoop]);

  const handleSaveDetails = useCallback((next: CustomWeddingDetails) => {
    setCustomDetails(next);
    saveCustomDetails(next);
  }, []);

  return (
    <div className="relative min-h-[100svh] bg-[#1b050a] text-[#faf3e6]">
      {/* Minimal Traditional Ribbon-Cutting & Silk Stage-Curtain Opening */}
      <GrandOpeningOverlay onStartCelebration={handleStartCelebration} />

      {/* Persistent Upper-Right Real-Time IST Countdown */}
      <FloatingCountdownWidget onJumpToDetails={() => scrollToScene('details')} />

      {/* Right-Edge Slide Navigation, Family Details, Upload Your Music & Audio Toggle */}
      <FloatingControls
        isPlaying={isPlaying}
        onToggleAudio={handleToggleAudio}
        onOpenCustomizer={() => setCustomizerOpen(true)}
        onOpenMusicSettings={() => setMusicDrawerOpen(true)}
        activeSceneId={activeSceneId}
        onNavigateScene={scrollToScene}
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

      <CustomizerDrawer
        open={customizerOpen}
        details={customDetails}
        onClose={() => setCustomizerOpen(false)}
        onSave={handleSaveDetails}
      />

      <MusicControlsDrawer
        open={musicDrawerOpen}
        musicRecord={musicRecord}
        isPlaying={isPlaying}
        volume={musicVolume}
        loop={musicLoop}
        isSaving={isSavingMusic}
        onClose={() => setMusicDrawerOpen(false)}
        onTogglePlay={handleToggleAudio}
        onVolumeChange={handleVolumeChange}
        onLoopChange={handleLoopChange}
        onApplyUpload={handleApplyUpload}
        onRemoveUpload={handleRemoveUpload}
      />
    </div>
  );
}
