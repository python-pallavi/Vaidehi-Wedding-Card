export interface MusicSettings {
  volume: number;
  loop: boolean;
}

export interface UploadedMusicRecord {
  enabled: boolean;
  fileName: string | null;
  ext: string | null;
  mimeType: string | null;
  size: number | null;
  url: string | null;
  volume: number;
  loop: boolean;
  source: 'project' | 'local' | 'default';
}

export const ALLOWED_AUDIO_EXTENSIONS = ['mp3', 'wav', 'm4a', 'aac'] as const;
export type AllowedAudioExt = (typeof ALLOWED_AUDIO_EXTENSIONS)[number];
export const MAX_AUDIO_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

const SETTINGS_LOCAL_KEY = 'vaidehi_aniruddha_music_settings_v1';
const IDB_NAME = 'vaidehi_aniruddha_music_db';
const IDB_STORE = 'tracks';
const IDB_KEY = 'primary_wedding_music';

const EXT_MIME_MAP: Record<AllowedAudioExt, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
};

interface LocalTrackBlob {
  blob: Blob;
  fileName: string;
  ext: AllowedAudioExt;
  mimeType: string;
  size: number;
  updatedAt: string;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateAudioFile(
  file: File,
): { ok: true; ext: AllowedAudioExt; mimeType: string } | { ok: false; error: string } {
  const parts = file.name.toLowerCase().split('.');
  const rawExt = parts.length > 1 ? parts.pop() || '' : '';
  const typeLower = (file.type || '').toLowerCase();

  let matchedExt: AllowedAudioExt | null = null;
  if ((ALLOWED_AUDIO_EXTENSIONS as readonly string[]).includes(rawExt)) {
    matchedExt = rawExt as AllowedAudioExt;
  } else if (typeLower.includes('mpeg') || typeLower.includes('mp3')) {
    matchedExt = 'mp3';
  } else if (typeLower.includes('wav')) {
    matchedExt = 'wav';
  } else if (typeLower.includes('m4a') || typeLower.includes('mp4')) {
    matchedExt = 'm4a';
  } else if (typeLower.includes('aac')) {
    matchedExt = 'aac';
  }

  if (!matchedExt) {
    return {
      ok: false,
      error: 'Unsupported format. Please select an MP3, WAV, M4A, or AAC audio file.',
    };
  }

  if (file.size === 0) {
    return {
      ok: false,
      error: 'The selected audio file appears to be empty.',
    };
  }

  if (file.size > MAX_AUDIO_FILE_BYTES) {
    return {
      ok: false,
      error: `File is too large (${formatFileSize(file.size)}). Please choose an audio file under 20 MB.`,
    };
  }

  return {
    ok: true,
    ext: matchedExt,
    mimeType: file.type || EXT_MIME_MAP[matchedExt],
  };
}

export function loadLocalMusicSettings(): MusicSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_LOCAL_KEY);
    if (!raw) return { volume: 0.72, loop: true };
    const parsed = JSON.parse(raw) as Partial<MusicSettings>;
    return {
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : 0.72,
      loop: typeof parsed.loop === 'boolean' ? parsed.loop : true,
    };
  } catch {
    return { volume: 0.72, loop: true };
  }
}

export function saveLocalMusicSettings(settings: MusicSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_LOCAL_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

function openTrackDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveTrackToIdb(record: LocalTrackBlob): Promise<void> {
  const db = await openTrackDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(record, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function loadTrackFromIdb(): Promise<LocalTrackBlob | null> {
  const db = await openTrackDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => resolve((req.result as LocalTrackBlob | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function clearTrackFromIdb(): Promise<void> {
  const db = await openTrackDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Loads active wedding music configuration on startup.
 * Checks published server file (`/uploads/music-settings.json` / `/api/music/status`) first
 * so all visitors hear the uploaded music, and falls back to browser IndexedDB if needed.
 */
export async function loadActiveMusicRecord(): Promise<{
  record: UploadedMusicRecord;
  objectUrlToRevoke: string | null;
}> {
  const localPrefs = loadLocalMusicSettings();

  // 1) Try published project asset / API status
  for (const endpoint of ['/api/music/status', '/uploads/music-settings.json']) {
    try {
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('json')) continue;
      const data = (await res.json()) as Partial<UploadedMusicRecord>;
      if (data.enabled && data.url) {
        return {
          record: {
            enabled: true,
            fileName: data.fileName ?? 'Custom Wedding Music',
            ext: data.ext ?? null,
            mimeType: data.mimeType ?? 'audio/mpeg',
            size: data.size ?? null,
            url: data.url,
            volume:
              typeof data.volume === 'number' && Number.isFinite(data.volume)
                ? Math.max(0, Math.min(1, data.volume))
                : localPrefs.volume,
            loop: typeof data.loop === 'boolean' ? data.loop : localPrefs.loop,
            source: 'project',
          },
          objectUrlToRevoke: null,
        };
      }
      // Server/static config exists and explicitly disabled -> still check local IDB fallback
      break;
    } catch {
      // Try next endpoint
    }
  }

  // 2) Fallback: check IndexedDB local upload
  const localTrack = await loadTrackFromIdb();
  if (localTrack?.blob) {
    const objectUrl = URL.createObjectURL(localTrack.blob);
    return {
      record: {
        enabled: true,
        fileName: localTrack.fileName,
        ext: localTrack.ext,
        mimeType: localTrack.mimeType,
        size: localTrack.size,
        url: objectUrl,
        volume: localPrefs.volume,
        loop: localPrefs.loop,
        source: 'local',
      },
      objectUrlToRevoke: objectUrl,
    };
  }

  return {
    record: {
      enabled: false,
      fileName: null,
      ext: null,
      mimeType: null,
      size: null,
      url: null,
      volume: localPrefs.volume,
      loop: localPrefs.loop,
      source: 'default',
    },
    objectUrlToRevoke: null,
  };
}

/**
 * Persists an uploaded audio file to BOTH the workspace server (`public/uploads/...`,
 * included in published builds) AND browser IndexedDB (instant offline resilience).
 */
export async function saveUploadedWeddingMusic(
  file: File,
  ext: AllowedAudioExt,
  mimeType: string,
  settings: MusicSettings,
): Promise<{
  record: UploadedMusicRecord;
  objectUrlToRevoke: string | null;
}> {
  saveLocalMusicSettings(settings);
  await saveTrackToIdb({
    blob: file,
    fileName: file.name,
    ext,
    mimeType,
    size: file.size,
    updatedAt: new Date().toISOString(),
  });

  // Upload to server so it lives in public/uploads/ and works in the published invitation
  try {
    const buffer = await file.arrayBuffer();
    const res = await fetch('/api/music', {
      method: 'POST',
      headers: {
        'Content-Type': mimeType || 'application/octet-stream',
        'x-music-ext': ext,
        'x-music-name': encodeURIComponent(file.name),
        'x-music-volume': String(settings.volume),
        'x-music-loop': String(settings.loop),
      },
      body: buffer,
    });

    if (res.ok) {
      const data = (await res.json()) as UploadedMusicRecord;
      if (data.url) {
        return {
          record: {
            enabled: true,
            fileName: data.fileName ?? file.name,
            ext: data.ext ?? ext,
            mimeType: data.mimeType ?? mimeType,
            size: data.size ?? file.size,
            url: data.url,
            volume: settings.volume,
            loop: settings.loop,
            source: 'project',
          },
          objectUrlToRevoke: null,
        };
      }
    }
  } catch {
    // Fallback cleanly to local IndexedDB copy below
  }

  const objectUrl = URL.createObjectURL(file);
  return {
    record: {
      enabled: true,
      fileName: file.name,
      ext,
      mimeType,
      size: file.size,
      url: objectUrl,
      volume: settings.volume,
      loop: settings.loop,
      source: 'local',
    },
    objectUrlToRevoke: objectUrl,
  };
}

export async function persistMusicSettings(settings: MusicSettings): Promise<void> {
  saveLocalMusicSettings(settings);
  try {
    await fetch('/api/music/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
  } catch {
    // Local settings already saved
  }
}

export async function removeUploadedWeddingMusic(
  settings: MusicSettings,
): Promise<UploadedMusicRecord> {
  await clearTrackFromIdb();
  try {
    await fetch('/api/music', { method: 'DELETE' });
  } catch {
    // Ignore if running in static hosting
  }
  return {
    enabled: false,
    fileName: null,
    ext: null,
    mimeType: null,
    size: null,
    url: null,
    volume: settings.volume,
    loop: settings.loop,
    source: 'default',
  };
}
