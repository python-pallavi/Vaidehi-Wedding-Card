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
  source: 'project' | 'default';
  fileMissing?: boolean;
}

export const ALLOWED_AUDIO_EXTENSIONS = ['mp3', 'wav', 'm4a', 'aac'] as const;
export type AllowedAudioExt = (typeof ALLOWED_AUDIO_EXTENSIONS)[number];
export const MAX_AUDIO_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

const SETTINGS_LOCAL_KEY = 'vaidehi_aniruddha_music_settings_v1';

const EXT_MIME_MAP: Record<AllowedAudioExt, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
};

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
      error: 'Unsupported format. Please select an MP3, WAV, or M4A audio file.',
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
    if (!raw) return { volume: 0.78, loop: true };
    const parsed = JSON.parse(raw) as Partial<MusicSettings>;
    return {
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : 0.78,
      loop: typeof parsed.loop === 'boolean' ? parsed.loop : true,
    };
  } catch {
    return { volume: 0.78, loop: true };
  }
}

export function saveLocalMusicSettings(settings: MusicSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_LOCAL_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

async function checkAudioAssetExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    if (!res.ok) return false;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    return !contentType.includes('text/html');
  } catch {
    return false;
  }
}

/**
 * Loads the single permanent wedding music configuration published by the owner.
 * Reads `/api/music/status` when in owner edit mode (for instant disk verification)
 * and reads static `/uploads/music-settings.json` first for public guests so
 * Cloudflare Pages and other static hosts incur zero API 404 console errors.
 */
export async function loadActiveMusicRecord(isHostMode = false): Promise<UploadedMusicRecord> {
  const localPrefs = loadLocalMusicSettings();
  const endpoints = isHostMode
    ? ['/api/music/status', '/uploads/music-settings.json']
    : ['/uploads/music-settings.json', '/api/music/status'];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('json')) continue;
      const data = (await res.json()) as Partial<UploadedMusicRecord> & {
        fileMissing?: boolean;
      };

      const volume =
        typeof data.volume === 'number' && Number.isFinite(data.volume)
          ? Math.max(0, Math.min(1, data.volume))
          : localPrefs.volume;
      const loop = typeof data.loop === 'boolean' ? data.loop : true;

      if (data.enabled && data.url) {
        let missing = Boolean(data.fileMissing);
        if (!missing && endpoint === '/uploads/music-settings.json' && isHostMode) {
          missing = !(await checkAudioAssetExists(data.url));
        }

        return {
          enabled: true,
          fileName: data.fileName ?? 'Wedding Soundtrack',
          ext: data.ext ?? null,
          mimeType: data.mimeType ?? 'audio/mpeg',
          size: data.size ?? null,
          url: missing ? null : data.url,
          volume,
          loop,
          source: 'project',
          fileMissing: missing,
        };
      }

      return {
        enabled: false,
        fileName: null,
        ext: null,
        mimeType: null,
        size: null,
        url: null,
        volume,
        loop,
        source: 'default',
        fileMissing: false,
      };
    } catch {
      // Try next endpoint
    }
  }

  return {
    enabled: false,
    fileName: null,
    ext: null,
    mimeType: null,
    size: null,
    url: null,
    volume: localPrefs.volume,
    loop: true,
    source: 'default',
    fileMissing: false,
  };
}

/**
 * Permanently saves the uploaded audio file to `public/uploads/` (and `dist/uploads/`
 * if built) via `/api/music` so it is included in the published website for all guests.
 * Throws a clear error if permanent saving fails — never pretends a browser-only copy is permanent.
 */
export async function saveUploadedWeddingMusic(
  file: File,
  ext: AllowedAudioExt,
  mimeType: string,
  settings: MusicSettings,
): Promise<UploadedMusicRecord> {
  saveLocalMusicSettings(settings);

  let res: Response;
  try {
    const buffer = await file.arrayBuffer();
    res = await fetch('/api/music', {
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
  } catch {
    throw new Error(
      'Unable to save this music permanently. Make sure you are running the invitation editor server (not a static preview) and try again.',
    );
  }

  let data: (Partial<UploadedMusicRecord> & { error?: string; savedToProject?: boolean }) | null =
    null;
  try {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('json')) {
      data = (await res.json()) as Partial<UploadedMusicRecord> & {
        error?: string;
        savedToProject?: boolean;
      };
    }
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(
      data?.error ||
        'Could not save your music permanently to the invitation project. Please try again.',
    );
  }

  if (!data?.savedToProject || !data.url) {
    throw new Error(
      'The upload did not complete permanently on the server. Please verify you are on the editable workspace URL and try again.',
    );
  }

  return {
    enabled: true,
    fileName: data.fileName ?? file.name,
    ext: data.ext ?? ext,
    mimeType: data.mimeType ?? mimeType,
    size: data.size ?? file.size,
    url: data.url,
    volume: settings.volume,
    loop: settings.loop,
    source: 'project',
    fileMissing: false,
  };
}

export async function persistMusicSettings(settings: MusicSettings): Promise<boolean> {
  saveLocalMusicSettings(settings);
  try {
    const res = await fetch('/api/music/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function removeUploadedWeddingMusic(
  settings: MusicSettings,
): Promise<UploadedMusicRecord> {
  let res: Response;
  try {
    res = await fetch('/api/music', { method: 'DELETE' });
  } catch {
    throw new Error(
      'Could not remove the uploaded music permanently. Please try again from the editor server.',
    );
  }

  if (!res.ok) {
    throw new Error(
      'Could not remove the uploaded music permanently from the invitation project.',
    );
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
    fileMissing: false,
  };
}
