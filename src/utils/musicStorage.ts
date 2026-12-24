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
export const DEFAULT_MUSIC_SETTINGS: MusicSettings = { volume: 0.78, loop: true };

export const PERMANENT_WEDDING_MUSIC_URL =
  'https://1d2a068c-vaidehiwedsaniruddha.pallavipathak884.workers.dev/uploads/wedding-background-music.mp3.mp3';

export const PERMANENT_WEDDING_MUSIC_RECORD: UploadedMusicRecord = {
  enabled: true,
  fileName: 'wedding-background-music.mp3.mp3',
  ext: 'mp3',
  mimeType: 'audio/mpeg',
  size: null,
  url: PERMANENT_WEDDING_MUSIC_URL,
  volume: DEFAULT_MUSIC_SETTINGS.volume,
  loop: DEFAULT_MUSIC_SETTINGS.loop,
  source: 'project',
  fileMissing: false,
};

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

function isRemoteHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

async function checkAudioAssetExists(url: string): Promise<boolean> {
  if (isRemoteHttpUrl(url)) return true;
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
 * Defaults directly to PERMANENT_WEDDING_MUSIC_URL so every visitor hears the exact
 * deployed Cloudflare Workers MP3 with zero old/fallback background music.
 */
export async function loadActiveMusicRecord(isHostMode = false): Promise<UploadedMusicRecord> {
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
          : DEFAULT_MUSIC_SETTINGS.volume;
      const loop = typeof data.loop === 'boolean' ? data.loop : DEFAULT_MUSIC_SETTINGS.loop;

      if (data.enabled && data.url) {
        const remote = isRemoteHttpUrl(data.url);
        let missing = remote ? false : Boolean(data.fileMissing);
        if (!remote && !missing && endpoint === '/uploads/music-settings.json' && isHostMode) {
          missing = !(await checkAudioAssetExists(data.url));
        }

        return {
          enabled: true,
          fileName: data.fileName ?? 'wedding-background-music.mp3.mp3',
          ext: data.ext ?? 'mp3',
          mimeType: data.mimeType ?? 'audio/mpeg',
          size: data.size ?? null,
          url: missing ? null : data.url,
          volume,
          loop,
          source: 'project',
          fileMissing: missing,
        };
      }

      if (data.enabled === false) {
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
      }
    } catch {
      // Try next endpoint
    }
  }

  return PERMANENT_WEDDING_MUSIC_RECORD;
}

/**
 * Permanently saves the uploaded audio file via `/api/music` (Express `public/uploads/`
 * in AI Studio Preview or Cloudflare R2 + KV in Cloudflare Workers).
 * Throws a clear error if permanent shared storage is unavailable or fails.
 */
export async function saveUploadedWeddingMusic(
  file: File,
  ext: AllowedAudioExt,
  mimeType: string,
  settings: MusicSettings,
): Promise<UploadedMusicRecord> {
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
      'Unable to reach permanent storage to save this music. Please check your server or Cloudflare R2/KV bindings and try again.',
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
        'Could not save your music permanently. On Cloudflare Workers, make sure the WEDDING_MEDIA (R2) and WEDDING_KV (KV) bindings are connected.',
    );
  }

  if (!data?.savedToProject || !data.url) {
    throw new Error(
      'Permanent storage did not confirm the upload. Please verify your server or Cloudflare R2/KV configuration and try again.',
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

export async function persistMusicSettings(
  settings: MusicSettings,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/music/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!res.ok) {
      let msg = 'Could not save music settings permanently.';
      try {
        const body = (await res.json()) as { error?: string };
        if (body.error) msg = body.error;
      } catch {
        // Keep default message
      }
      return { ok: false, error: msg };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Unable to reach permanent storage to save music settings.',
    };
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
      'Could not remove the uploaded music permanently. Please verify your server or Cloudflare R2/KV configuration.',
    );
  }

  if (!res.ok) {
    let msg = 'Could not remove the uploaded music permanently from shared storage.';
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) msg = body.error;
    } catch {
      // Keep default message
    }
    throw new Error(msg);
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
