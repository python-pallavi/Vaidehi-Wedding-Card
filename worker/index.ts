/**
 * Cloudflare Worker backend for the Vaidehi & Aniruddha Wedding Invitation.
 *
 * - Serves the built Vite SPA assets from `env.ASSETS` (`./dist`).
 * - Stores the permanent custom wedding music file in Cloudflare R2 (`env.WEDDING_MEDIA`).
 * - Stores music settings (volume, loop, filename) and family details in Cloudflare KV (`env.WEDDING_KV`).
 * - Never falls back to browser localStorage or old built-in background music.
 * - Returns clear HTTP 503 messages if KV or R2 bindings are not yet configured in Cloudflare.
 */

interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

interface R2ObjectBodyLike {
  body: ReadableStream | null;
  size: number;
  httpEtag?: string;
  httpMetadata?: { contentType?: string };
}

interface R2BucketLike {
  get(key: string): Promise<R2ObjectBodyLike | null>;
  head(key: string): Promise<{ size: number; httpMetadata?: { contentType?: string } } | null>;
  put(
    key: string,
    value: ArrayBuffer | ReadableStream,
    options?: { httpMetadata?: { contentType?: string } },
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  WEDDING_KV?: KVNamespaceLike;
  WEDDING_MEDIA?: R2BucketLike;
}

interface StoredMusicSettings {
  enabled: boolean;
  fileName: string | null;
  ext: string | null;
  mimeType: string | null;
  size: number | null;
  url: string | null;
  volume: number;
  loop: boolean;
  updatedAt: string;
}

interface CustomWeddingDetails {
  brideFather: string;
  brideMother: string;
  brideGrandparents: string;
  groomFather: string;
  groomMother: string;
  groomGrandparents: string;
  parkingInfo: string;
  nearbyLandmark: string;
  contactInfo: string;
}

const KV_MUSIC_KEY = 'wedding_music_settings_v1';
const KV_DETAILS_KEY = 'wedding_custom_details_v1';
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

const ALLOWED_EXT_TO_MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
};

const DEFAULT_DETAILS: CustomWeddingDetails = {
  brideFather: 'Shyamkant Jahagirdar',
  brideMother: 'Manali Jahagirdar',
  brideGrandparents: '',
  groomFather: 'Sanjay Tapkire',
  groomMother: 'Dipal Tapkire',
  groomGrandparents: '',
  parkingInfo: '',
  nearbyLandmark: '',
  contactInfo: '',
};

function defaultMusicSettings(): StoredMusicSettings {
  return {
    enabled: false,
    fileName: null,
    ext: null,
    mimeType: null,
    size: null,
    url: null,
    volume: 0.78,
    loop: true,
    updatedAt: new Date().toISOString(),
  };
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function sanitizeText(value: unknown, fallback = '', maxLen = 140): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeDetails(raw: Partial<CustomWeddingDetails>): CustomWeddingDetails {
  const brideFather = sanitizeText(raw.brideFather);
  const brideMother = sanitizeText(raw.brideMother);
  const groomFather = sanitizeText(raw.groomFather);
  const groomMother = sanitizeText(raw.groomMother);
  return {
    brideFather: brideFather || DEFAULT_DETAILS.brideFather,
    brideMother: brideMother || DEFAULT_DETAILS.brideMother,
    brideGrandparents: sanitizeText(raw.brideGrandparents),
    groomFather: groomFather || DEFAULT_DETAILS.groomFather,
    groomMother: groomMother || DEFAULT_DETAILS.groomMother,
    groomGrandparents: sanitizeText(raw.groomGrandparents),
    parkingInfo: sanitizeText(raw.parkingInfo, '', 200),
    nearbyLandmark: sanitizeText(raw.nearbyLandmark, '', 200),
    contactInfo: sanitizeText(raw.contactInfo, '', 120),
  };
}

function sanitizeDisplayFileName(raw: string, ext: string): string {
  const parts = String(raw || '').split(/[/\\]/);
  const base = (parts[parts.length - 1] || `wedding-music.${ext}`)
    .replace(/[^\w.\- ()]/g, '')
    .trim()
    .slice(0, 90);
  return base || `wedding-music.${ext}`;
}

function resolveAllowedExt(rawExt: string, mimeType: string): string | null {
  const cleaned = rawExt.toLowerCase().replace(/^\./, '').trim();
  if (cleaned && Object.prototype.hasOwnProperty.call(ALLOWED_EXT_TO_MIME, cleaned)) {
    return cleaned;
  }
  const m = mimeType.toLowerCase();
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3';
  if (m.includes('wav')) return 'wav';
  if (m.includes('m4a') || m.includes('mp4')) return 'm4a';
  if (m.includes('aac')) return 'aac';
  return null;
}

async function readKvMusicSettings(env: Env): Promise<StoredMusicSettings | null> {
  if (!env.WEDDING_KV) return null;
  try {
    const raw = await env.WEDDING_KV.get(KV_MUSIC_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredMusicSettings>;
    return {
      ...defaultMusicSettings(),
      ...parsed,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : 0.78,
      loop: typeof parsed.loop === 'boolean' ? parsed.loop : true,
    };
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // ─── Music Status ──────────────────────────────────────────────────────────
    if (
      request.method === 'GET' &&
      (pathname === '/api/music/status' || pathname === '/uploads/music-settings.json')
    ) {
      const kvSettings = await readKvMusicSettings(env);
      if (kvSettings) {
        let exists = false;
        if (kvSettings.enabled && kvSettings.url) {
          if (/^https?:\/\//i.test(kvSettings.url)) {
            exists = true;
          } else {
            const fileName = kvSettings.url.split('?')[0].split('/').pop() || '';
            if (env.WEDDING_MEDIA && fileName) {
              const head = await env.WEDDING_MEDIA.head(`uploads/${fileName}`);
              exists = Boolean(head && head.size > 0);
            } else {
              const assetRes = await env.ASSETS.fetch(
                new Request(new URL(`/uploads/${fileName}`, url.origin), { method: 'HEAD' }),
              );
              exists =
                assetRes.ok && !(assetRes.headers.get('content-type') || '').includes('text/html');
            }
          }
        }
        return jsonResponse({
          ...kvSettings,
          fileMissing: Boolean(kvSettings.enabled && kvSettings.url && !exists),
          savedToProject: exists,
        });
      }

      // Fall back to static music-settings.json bundled in dist/uploads/
      const staticRes = await env.ASSETS.fetch(
        new Request(new URL('/uploads/music-settings.json', url.origin)),
      );
      if (staticRes.ok && (staticRes.headers.get('content-type') || '').includes('json')) {
        const parsed = (await staticRes.json()) as Partial<StoredMusicSettings>;
        const settings: StoredMusicSettings = {
          ...defaultMusicSettings(),
          ...parsed,
        };
        let exists = false;
        if (settings.enabled && settings.url) {
          if (/^https?:\/\//i.test(settings.url)) {
            exists = true;
          } else {
            const fileName = settings.url.split('?')[0].split('/').pop() || '';
            if (fileName) {
              const headRes = await env.ASSETS.fetch(
                new Request(new URL(`/uploads/${fileName}`, url.origin), { method: 'HEAD' }),
              );
              exists =
                headRes.ok && !(headRes.headers.get('content-type') || '').includes('text/html');
            }
          }
        }
        return jsonResponse({
          ...settings,
          fileMissing: Boolean(settings.enabled && settings.url && !exists),
          savedToProject: exists,
        });
      }

      return jsonResponse({
        ...defaultMusicSettings(),
        fileMissing: false,
        savedToProject: false,
      });
    }

    // ─── Stream Uploaded Audio from R2 (or Static Assets) ─────────────────────
    if ((request.method === 'GET' || request.method === 'HEAD') && pathname.startsWith('/uploads/custom-wedding-music.')) {
      const fileName = pathname.split('/').pop() || '';
      if (env.WEDDING_MEDIA && fileName) {
        const obj = await env.WEDDING_MEDIA.get(`uploads/${fileName}`);
        if (obj) {
          const ext = fileName.split('.').pop()?.toLowerCase() || 'mp3';
          const contentType =
            obj.httpMetadata?.contentType || ALLOWED_EXT_TO_MIME[ext] || 'audio/mpeg';
          const headers = new Headers({
            'Content-Type': contentType,
            'Content-Length': String(obj.size),
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=86400',
          });
          if (obj.httpEtag) headers.set('ETag', obj.httpEtag);
          return new Response(request.method === 'HEAD' ? null : obj.body, {
            status: 200,
            headers,
          });
        }
      }
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.ok && !(assetRes.headers.get('content-type') || '').includes('text/html')) {
        return assetRes;
      }
      return new Response('Uploaded audio not found', { status: 404 });
    }

    // ─── Upload / Replace Permanent Music (Requires R2 + KV) ──────────────────
    if (request.method === 'POST' && pathname === '/api/music') {
      if (!env.WEDDING_KV || !env.WEDDING_MEDIA) {
        return jsonResponse(
          {
            error:
              'Permanent Cloudflare storage is not connected yet. Bind an R2 bucket as WEDDING_MEDIA and a KV namespace as WEDDING_KV in wrangler.jsonc (or your Cloudflare Worker Settings), then redeploy.',
          },
          503,
        );
      }

      const contentLength = Number(request.headers.get('content-length') || '0');
      if (contentLength > MAX_UPLOAD_BYTES) {
        return jsonResponse(
          { error: 'Audio file is too large. Please upload a file under 20 MB.' },
          413,
        );
      }

      const buffer = await request.arrayBuffer();
      if (buffer.byteLength === 0) {
        return jsonResponse({ error: 'Please select a valid audio file to upload.' }, 400);
      }
      if (buffer.byteLength > MAX_UPLOAD_BYTES) {
        return jsonResponse(
          { error: 'Audio file is too large. Please upload a file under 20 MB.' },
          413,
        );
      }

      const ext = resolveAllowedExt(
        request.headers.get('x-music-ext') || '',
        request.headers.get('content-type') || '',
      );
      if (!ext) {
        return jsonResponse(
          { error: 'Unsupported audio format. Please upload an MP3, WAV, M4A, or AAC file.' },
          400,
        );
      }

      let rawName = `wedding-music.${ext}`;
      const encodedName = request.headers.get('x-music-name');
      if (encodedName) {
        try {
          rawName = decodeURIComponent(encodedName);
        } catch {
          rawName = encodedName;
        }
      }
      const safeDisplayName = sanitizeDisplayFileName(rawName, ext);
      const current = (await readKvMusicSettings(env)) || defaultMusicSettings();
      const headerVolume = Number(request.headers.get('x-music-volume'));
      const volume =
        Number.isFinite(headerVolume) && headerVolume >= 0 && headerVolume <= 1
          ? headerVolume
          : current.volume;
      const headerLoop = request.headers.get('x-music-loop');
      const loop = headerLoop === 'false' ? false : headerLoop === 'true' ? true : current.loop;

      // Remove old files for other extensions
      for (const oldExt of Object.keys(ALLOWED_EXT_TO_MIME)) {
        if (oldExt !== ext) {
          await env.WEDDING_MEDIA.delete(`uploads/custom-wedding-music.${oldExt}`);
        }
      }

      const safeFileName = `custom-wedding-music.${ext}`;
      await env.WEDDING_MEDIA.put(`uploads/${safeFileName}`, buffer, {
        httpMetadata: { contentType: ALLOWED_EXT_TO_MIME[ext] },
      });

      const ts = Date.now();
      const next: StoredMusicSettings = {
        enabled: true,
        fileName: safeDisplayName,
        ext,
        mimeType: ALLOWED_EXT_TO_MIME[ext],
        size: buffer.byteLength,
        url: `/uploads/${safeFileName}?v=${ts}`,
        volume,
        loop,
        updatedAt: new Date(ts).toISOString(),
      };
      await env.WEDDING_KV.put(KV_MUSIC_KEY, JSON.stringify(next));

      return jsonResponse({
        ...next,
        fileMissing: false,
        savedToProject: true,
      });
    }

    // ─── Update Volume / Loop Settings ────────────────────────────────────────
    if (request.method === 'PATCH' && pathname === '/api/music/settings') {
      if (!env.WEDDING_KV) {
        return jsonResponse(
          {
            error:
              'Permanent Cloudflare storage is not connected yet. Bind a KV namespace as WEDDING_KV to save music settings.',
          },
          503,
        );
      }

      let body: { volume?: unknown; loop?: unknown } = {};
      try {
        body = (await request.json()) as { volume?: unknown; loop?: unknown };
      } catch {
        return jsonResponse({ error: 'Invalid settings payload.' }, 400);
      }

      const current = (await readKvMusicSettings(env)) || defaultMusicSettings();
      const next: StoredMusicSettings = {
        ...current,
        volume:
          typeof body.volume === 'number' && Number.isFinite(body.volume)
            ? Math.max(0, Math.min(1, body.volume))
            : current.volume,
        loop: typeof body.loop === 'boolean' ? body.loop : current.loop,
        updatedAt: new Date().toISOString(),
      };
      await env.WEDDING_KV.put(KV_MUSIC_KEY, JSON.stringify(next));
      return jsonResponse({ ...next, savedToProject: Boolean(next.enabled && next.url) });
    }

    // ─── Remove Uploaded Music ────────────────────────────────────────────────
    if (request.method === 'DELETE' && pathname === '/api/music') {
      if (!env.WEDDING_KV || !env.WEDDING_MEDIA) {
        return jsonResponse(
          {
            error:
              'Permanent Cloudflare storage is not connected yet. Bind WEDDING_MEDIA (R2) and WEDDING_KV (KV) to remove music permanently.',
          },
          503,
        );
      }

      const current = (await readKvMusicSettings(env)) || defaultMusicSettings();
      for (const ext of Object.keys(ALLOWED_EXT_TO_MIME)) {
        await env.WEDDING_MEDIA.delete(`uploads/custom-wedding-music.${ext}`);
      }
      const next: StoredMusicSettings = {
        ...defaultMusicSettings(),
        volume: current.volume,
        loop: current.loop,
      };
      await env.WEDDING_KV.put(KV_MUSIC_KEY, JSON.stringify(next));
      return jsonResponse({ ...next, fileMissing: false, savedToProject: false });
    }

    // ─── Get Family & Venue Details ───────────────────────────────────────────
    if (
      request.method === 'GET' &&
      (pathname === '/api/details' || pathname === '/uploads/wedding-details.json')
    ) {
      if (env.WEDDING_KV) {
        const raw = await env.WEDDING_KV.get(KV_DETAILS_KEY);
        if (raw) {
          try {
            return jsonResponse(sanitizeDetails(JSON.parse(raw) as Partial<CustomWeddingDetails>));
          } catch {
            // Fall through to static defaults
          }
        }
      }
      const staticRes = await env.ASSETS.fetch(
        new Request(new URL('/uploads/wedding-details.json', url.origin)),
      );
      if (staticRes.ok && (staticRes.headers.get('content-type') || '').includes('json')) {
        const parsed = (await staticRes.json()) as Partial<CustomWeddingDetails>;
        return jsonResponse(sanitizeDetails(parsed));
      }
      return jsonResponse(DEFAULT_DETAILS);
    }

    // ─── Save Family & Venue Details (Requires KV) ────────────────────────────
    if (request.method === 'PUT' && pathname === '/api/details') {
      if (!env.WEDDING_KV) {
        return jsonResponse(
          {
            error:
              'Permanent Cloudflare storage is not connected yet. Bind a KV namespace as WEDDING_KV in your Cloudflare Worker Settings to save family details permanently for all guests.',
          },
          503,
        );
      }

      let body: Partial<CustomWeddingDetails>;
      try {
        body = (await request.json()) as Partial<CustomWeddingDetails>;
      } catch {
        return jsonResponse({ error: 'Invalid family details payload.' }, 400);
      }

      const clean = sanitizeDetails(body);
      await env.WEDDING_KV.put(KV_DETAILS_KEY, JSON.stringify(clean));
      return jsonResponse(clean);
    }

    // ─── Missing Upload Paths Must Return 404 (Not index.html) ────────────────
    if (pathname.startsWith('/uploads/')) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.ok && !(assetRes.headers.get('content-type') || '').includes('text/html')) {
        return assetRes;
      }
      return new Response('Uploaded asset not found', { status: 404 });
    }

    // ─── Serve Static SPA Assets ──────────────────────────────────────────────
    return env.ASSETS.fetch(request);
  },
};
