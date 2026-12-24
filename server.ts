import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');
const DIST_UPLOADS_DIR = path.resolve(__dirname, 'dist', 'uploads');
const SETTINGS_FILE = path.join(UPLOADS_DIR, 'music-settings.json');
const DETAILS_FILE = path.join(UPLOADS_DIR, 'wedding-details.json');
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

const ALLOWED_EXT_TO_MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
};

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

interface StoredWeddingDetails {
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

const DEFAULT_DETAILS: StoredWeddingDetails = {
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

function sanitizeText(value: unknown, fallback = '', maxLen = 140): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeDetails(raw: Partial<StoredWeddingDetails>): StoredWeddingDetails {
  return {
    brideFather: sanitizeText(raw.brideFather) || DEFAULT_DETAILS.brideFather,
    brideMother: sanitizeText(raw.brideMother) || DEFAULT_DETAILS.brideMother,
    brideGrandparents: sanitizeText(raw.brideGrandparents),
    groomFather: sanitizeText(raw.groomFather) || DEFAULT_DETAILS.groomFather,
    groomMother: sanitizeText(raw.groomMother) || DEFAULT_DETAILS.groomMother,
    groomGrandparents: sanitizeText(raw.groomGrandparents),
    parkingInfo: sanitizeText(raw.parkingInfo, '', 200),
    nearbyLandmark: sanitizeText(raw.nearbyLandmark, '', 200),
    contactInfo: sanitizeText(raw.contactInfo, '', 120),
  };
}

function ensureUploadsDir(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function hasDistDir(): boolean {
  return fs.existsSync(path.resolve(__dirname, 'dist'));
}

function syncUploadsToDist(): void {
  if (!hasDistDir()) return;
  try {
    fs.mkdirSync(DIST_UPLOADS_DIR, { recursive: true });
    for (const ext of Object.keys(ALLOWED_EXT_TO_MIME)) {
      const distCandidate = path.join(DIST_UPLOADS_DIR, `custom-wedding-music.${ext}`);
      const pubCandidate = path.join(UPLOADS_DIR, `custom-wedding-music.${ext}`);
      if (fs.existsSync(pubCandidate)) {
        fs.copyFileSync(pubCandidate, distCandidate);
      } else if (fs.existsSync(distCandidate)) {
        fs.unlinkSync(distCandidate);
      }
    }
    if (fs.existsSync(SETTINGS_FILE)) {
      fs.copyFileSync(SETTINGS_FILE, path.join(DIST_UPLOADS_DIR, 'music-settings.json'));
    }
    if (fs.existsSync(DETAILS_FILE)) {
      fs.copyFileSync(DETAILS_FILE, path.join(DIST_UPLOADS_DIR, 'wedding-details.json'));
    }
  } catch {
    // Best-effort sync; primary persistence is always public/uploads
  }
}

function readDetails(): StoredWeddingDetails {
  ensureUploadsDir();
  try {
    if (!fs.existsSync(DETAILS_FILE)) return DEFAULT_DETAILS;
    const raw = fs.readFileSync(DETAILS_FILE, 'utf-8');
    return sanitizeDetails(JSON.parse(raw) as Partial<StoredWeddingDetails>);
  } catch {
    return DEFAULT_DETAILS;
  }
}

function writeDetails(next: StoredWeddingDetails): void {
  ensureUploadsDir();
  fs.writeFileSync(DETAILS_FILE, JSON.stringify(next, null, 2), 'utf-8');
  syncUploadsToDist();
}

function defaultSettings(): StoredMusicSettings {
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

function readSettings(): StoredMusicSettings {
  ensureUploadsDir();
  try {
    if (!fs.existsSync(SETTINGS_FILE)) {
      return defaultSettings();
    }
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoredMusicSettings>;
    return {
      ...defaultSettings(),
      ...parsed,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : 0.78,
      loop: typeof parsed.loop === 'boolean' ? parsed.loop : true,
    };
  } catch {
    return defaultSettings();
  }
}

function isAudioFilePresent(settings: StoredMusicSettings): boolean {
  if (!settings.enabled || !settings.url) return false;
  if (/^https?:\/\//i.test(settings.url)) return true;
  const cleanUrlPath = settings.url.split('?')[0];
  const baseName = path.basename(cleanUrlPath);
  if (!baseName) return false;
  const fullPath = path.join(UPLOADS_DIR, baseName);
  try {
    return fs.existsSync(fullPath) && fs.statSync(fullPath).size > 0;
  } catch {
    return false;
  }
}

function writeSettings(next: StoredMusicSettings): void {
  ensureUploadsDir();
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2), 'utf-8');
  syncUploadsToDist();
}

function removeExistingAudioFiles(): void {
  ensureUploadsDir();
  for (const ext of Object.keys(ALLOWED_EXT_TO_MIME)) {
    const candidate = path.join(UPLOADS_DIR, `custom-wedding-music.${ext}`);
    if (fs.existsSync(candidate)) {
      try {
        fs.unlinkSync(candidate);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
  syncUploadsToDist();
}

function sanitizeDisplayFileName(raw: string, ext: string): string {
  const base = path.basename(String(raw || 'wedding-music'))
    .replace(/[^\w.\- ()]/g, '')
    .trim()
    .slice(0, 90);
  if (!base) return `wedding-music.${ext}`;
  return base;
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

async function startServer(): Promise<void> {
  ensureUploadsDir();
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/details', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(readDetails());
  });

  app.put('/api/details', express.json({ limit: '32kb' }), (req, res) => {
    try {
      const clean = sanitizeDetails(req.body as Partial<StoredWeddingDetails>);
      writeDetails(clean);
      res.json(clean);
    } catch {
      res.status(500).json({ error: 'Could not save family details permanently.' });
    }
  });

  app.get('/api/music/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const settings = readSettings();
    const exists = isAudioFilePresent(settings);
    res.json({
      ...settings,
      fileMissing: Boolean(settings.enabled && settings.url && !exists),
      savedToProject: exists,
    });
  });

  app.post(
    '/api/music',
    express.raw({
      type: ['audio/*', 'application/octet-stream', 'video/mp4'],
      limit: MAX_UPLOAD_BYTES + 1024,
    }),
    (req, res) => {
      try {
        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
          res.status(400).json({ error: 'Please select a valid audio file to upload.' });
          return;
        }
        if (req.body.length > MAX_UPLOAD_BYTES) {
          res.status(413).json({
            error: 'Audio file is too large. Please upload a file under 20 MB.',
          });
          return;
        }

        const headerExt = String(req.header('x-music-ext') || '');
        const headerMime = String(req.header('content-type') || '');
        const ext = resolveAllowedExt(headerExt, headerMime);
        if (!ext) {
          res.status(400).json({
            error: 'Unsupported audio format. Please upload an MP3, WAV, M4A, or AAC file.',
          });
          return;
        }

        let rawName = `wedding-music.${ext}`;
        const encodedName = req.header('x-music-name');
        if (encodedName) {
          try {
            rawName = decodeURIComponent(encodedName);
          } catch {
            rawName = encodedName;
          }
        }
        const safeDisplayName = sanitizeDisplayFileName(rawName, ext);
        const current = readSettings();
        const headerVolume = Number(req.header('x-music-volume'));
        const volume =
          Number.isFinite(headerVolume) && headerVolume >= 0 && headerVolume <= 1
            ? headerVolume
            : current.volume;
        const headerLoop = req.header('x-music-loop');
        const loop = headerLoop === 'false' ? false : headerLoop === 'true' ? true : current.loop;

        removeExistingAudioFiles();
        const safeFileName = `custom-wedding-music.${ext}`;
        const targetPath = path.join(UPLOADS_DIR, safeFileName);
        fs.writeFileSync(targetPath, req.body);

        const writtenStats = fs.statSync(targetPath);
        if (writtenStats.size !== req.body.length) {
          res.status(500).json({
            error: 'The uploaded audio file could not be verified on disk. Please try again.',
          });
          return;
        }

        const ts = Date.now();
        const nextSettings: StoredMusicSettings = {
          enabled: true,
          fileName: safeDisplayName,
          ext,
          mimeType: ALLOWED_EXT_TO_MIME[ext],
          size: writtenStats.size,
          url: `/uploads/${safeFileName}?v=${ts}`,
          volume,
          loop,
          updatedAt: new Date(ts).toISOString(),
        };
        writeSettings(nextSettings);

        res.json({
          ...nextSettings,
          fileMissing: false,
          savedToProject: true,
        });
      } catch {
        res.status(500).json({
          error: 'Could not save the uploaded audio file permanently. Please try again.',
        });
      }
    },
  );

  app.patch('/api/music/settings', express.json({ limit: '16kb' }), (req, res) => {
    try {
      const current = readSettings();
      const body = req.body as { volume?: unknown; loop?: unknown };
      const next: StoredMusicSettings = {
        ...current,
        volume:
          typeof body.volume === 'number' && Number.isFinite(body.volume)
            ? Math.max(0, Math.min(1, body.volume))
            : current.volume,
        loop: typeof body.loop === 'boolean' ? body.loop : current.loop,
        updatedAt: new Date().toISOString(),
      };
      writeSettings(next);
      res.json({
        ...next,
        fileMissing: Boolean(next.enabled && next.url && !isAudioFilePresent(next)),
        savedToProject: isAudioFilePresent(next),
      });
    } catch {
      res.status(500).json({ error: 'Could not update music settings.' });
    }
  });

  app.delete('/api/music', (_req, res) => {
    try {
      const current = readSettings();
      removeExistingAudioFiles();
      const next: StoredMusicSettings = {
        ...defaultSettings(),
        volume: current.volume,
        loop: current.loop,
      };
      writeSettings(next);
      res.json({
        ...next,
        fileMissing: false,
        savedToProject: false,
      });
    } catch {
      res.status(500).json({ error: 'Could not remove the uploaded music permanently.' });
    }
  });

  // Serve persisted uploads immediately in both dev and production, and return 404 (not index.html) when absent
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '1d' }));
  app.use('/uploads', (_req, res) => {
    res.status(404).type('text/plain').send('Uploaded asset not found');
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Wedding invitation server running on http://localhost:${PORT}`);
  });
}

void startServer();
