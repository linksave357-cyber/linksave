import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT || 7860);
const YTDLP_BIN = process.env.YTDLP_BIN || 'yt-dlp';
const YT_PROXY = (process.env.YT_PROXY || '').trim();
const MEDIA_PROXY = (process.env.MEDIA_PROXY || '').trim();
const MEDIA_PROXY_FOR_DOWNLOAD = process.env.MEDIA_PROXY_FOR_DOWNLOAD === 'true';

export function decodeCookiesContent(b64Value, rawValue) {
  if (!b64Value && !rawValue) return '';
  const content = b64Value
    ? Buffer.from(b64Value.replace(/\s+/g, ''), 'base64').toString('utf8')
    : rawValue;
  const hasCookieRow = content.split(/\r?\n/).some((line) => line && !line.startsWith('#') && line.split('\t').length >= 7);
  if (!hasCookieRow || content.includes('\uFFFD')) return '';
  return content;
}

function loadCookiesFile(b64Value, rawValue, filename) {
  const content = decodeCookiesContent(b64Value, rawValue);
  if (!content) {
    if (b64Value || rawValue) {
      console.error(`Ignoring ${filename}: invalid base64 or not a Netscape format cookies file.`);
    }
    return '';
  }
  const target = path.join(os.tmpdir(), filename);
  fs.writeFileSync(target, content);
  return target;
}

const COOKIES_FILE = loadCookiesFile(process.env.YT_COOKIES_B64, process.env.YT_COOKIES, 'linksave-yt-cookies.txt');
const IG_COOKIES_FILE = loadCookiesFile(process.env.IG_COOKIES_B64, process.env.IG_COOKIES, 'linksave-ig-cookies.txt');

function matchesHost(raw, pattern) {
  try {
    return pattern.test(new URL(raw).hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isYouTubeUrl(raw) {
  return matchesHost(raw, /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/);
}

export function isInstagramUrl(raw) {
  return matchesHost(raw, /(^|\.)instagram\.com$/);
}

function getYtDlpBaseArgs(url, useMediaProxy = true) {
  const args = ['--no-playlist', '--no-warnings', '--socket-timeout', '15'];
  if (isYouTubeUrl(url)) {
    if (COOKIES_FILE && fs.existsSync(COOKIES_FILE)) args.push('--cookies', COOKIES_FILE);
    if (YT_PROXY) args.push('--proxy', YT_PROXY);
  } else {
    if (isInstagramUrl(url) && IG_COOKIES_FILE && fs.existsSync(IG_COOKIES_FILE)) {
      args.push('--cookies', IG_COOKIES_FILE);
    }
    if (useMediaProxy && MEDIA_PROXY) args.push('--proxy', MEDIA_PROXY);
  }
  return args;
}

export function pickDirectMp4Formats(data) {
  const formats = Array.isArray(data?.formats) ? data.formats : [];
  const progressive = formats
    .filter(
      (f) =>
        f &&
        typeof f.url === 'string' &&
        f.url.startsWith('http') &&
        f.ext === 'mp4' &&
        f.vcodec &&
        f.vcodec !== 'none' &&
        /^(avc|h264)/i.test(f.vcodec) &&
        f.acodec &&
        f.acodec !== 'none'
    )
    .map((f) => ({ height: Number(f.height) || 0, url: f.url }))
    .sort((a, b) => b.height - a.height);

  if (progressive.length > 0) return progressive;
  if (typeof data?.url === 'string' && data.url.startsWith('http') && data.ext === 'mp4') {
    return [{ height: Number(data.height) || 0, url: data.url }];
  }
  return [];
}

if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
  const wingetLinks = path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links');
  if (fs.existsSync(wingetLinks) && !(process.env.PATH || '').includes(wingetLinks)) {
    process.env.PATH = `${wingetLinks};${process.env.PATH || ''}`;
  }
}
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://linksaves.com,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const MP3_QUALITIES = new Set(['128', '192', '256', '320']);
const MP4_QUALITIES = new Set(['360', '480', '720', '1080', '2160']);
const MAX_CONCURRENT_DOWNLOADS = Number(process.env.MAX_CONCURRENT_DOWNLOADS || 2);
const MAX_CONCURRENT_INFO = Number(process.env.MAX_CONCURRENT_INFO || 4);
const DOWNLOAD_TIMEOUT_MS = Number(process.env.DOWNLOAD_TIMEOUT_MS || 180_000);
const MAX_FILESIZE = process.env.MAX_FILESIZE || '250M';
const ALLOW_VIDEO_TRANSCODE = process.env.ALLOW_VIDEO_TRANSCODE === 'true';
const TURNSTILE_SECRET_KEY = (process.env.TURNSTILE_SECRET_KEY || '').trim();

// ponytail: in-memory active download counter & info cache; single-process ceiling.
const infoCache = new Map();
const inFlightInfo = new Map();
let activeDownloads = 0;
let activeInfoLookups = 0;

export function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    const parts = xff.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  return req.socket?.remoteAddress || 'unknown';
}

const ALLOWED_MEDIA_DOMAINS = /(^|\.)(instagram\.com|tiktok\.com|facebook\.com|fb\.watch|pinterest\.com|pin\.it|linkedin\.com|x\.com|twitter\.com|snapchat\.com)$/;

/** Validate public http(s) URL and restrict to supported social media domains. */
export function validatePublicUrl(raw) {
  if (!raw || typeof raw !== 'string' || raw.length > 2048) return null;
  let parsed;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_MEDIA_DOMAINS.test(host)) return null;
  return parsed.toString();
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin)) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function setCors(req, res) {
  const origin = req.headers.origin;
  if (isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function sanitizeFilename(name) {
  const clean = (name || 'media')
    .replace(/[^\w\s.-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 30)
    .replace(/[._-]+$/, '');
  return `linksaves_${clean || 'media'}`;
}

function runYtDlpJson(url) {
  return new Promise((resolve, reject) => {
    const infoArgs = ['-J', ...getYtDlpBaseArgs(url)];
    if (isYouTubeUrl(url)) {
      infoArgs.push('--extractor-args', 'youtube:skip=hls,dash,translated_subs');
    }
    infoArgs.push(url);
    const child = spawn(YTDLP_BIN, infoArgs, {
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Metadata lookup timed out'));
    }, 45_000);

    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (err) => {
      clearTimeout(timer);
      if (err.code === 'ENOENT') {
        reject(new Error(`Media engine (${YTDLP_BIN}) is not installed or not in PATH on the server.`));
        return;
      }
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(stderr.trim() || `yt-dlp exited with code ${code}`));
        return;
      }
      try {
        const data = JSON.parse(stdout);
        resolve({
          title: data.title || 'Media Download',
          thumbnail: data.thumbnail || '',
          duration: data.duration || 0,
          uploader: data.uploader || data.channel || '',
          extractor: data.extractor_key || '',
          directFormats: pickDirectMp4Formats(data),
          rawJson: stdout
        });
      } catch {
        reject(new Error('Failed to parse media metadata'));
      }
    });
  });
}

function runCommand(bin, args, timeoutMs = 120_000) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`${bin} timed out`));
    }, timeoutMs);
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr.trim() || `${bin} exited with code ${code}`));
    });
  });
}

export function isUniversalCodecPair(vcodec, acodec) {
  const vOk = /^(avc|h264)/i.test(vcodec || '');
  const aOk = /^(mp4a|aac)|^none$/i.test(acodec || '');
  return vOk && aOk;
}

/** Ensure MP4 uses universal H.264 + AAC so Windows Media Player, macOS, and iOS play it natively. */
async function ensureUniversalMp4(filePath) {
  const fixedPath = `${filePath}.fixed.mp4`;
  try {
    const out = await runCommand('ffprobe', [
      '-v', 'error',
      '-show_entries', 'stream=codec_type,codec_name',
      '-of', 'json',
      filePath
    ]);
    const streams = JSON.parse(out).streams || [];
    const vStream = streams.find((s) => s.codec_type === 'video');
    const aStream = streams.find((s) => s.codec_type === 'audio');
    const vCodec = vStream?.codec_name || '';
    const aCodec = aStream?.codec_name || '';

    const videoOk = !vCodec || vCodec === 'h264';
    const audioOk = !aCodec || aCodec === 'aac';
    if (videoOk && audioOk) return;
    if (!videoOk && !ALLOW_VIDEO_TRANSCODE) return;

    const ffArgs = ['-y', '-i', filePath];
    if (vCodec) {
      ffArgs.push(...(videoOk ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p']));
    }
    if (aCodec) {
      ffArgs.push(...(audioOk ? ['-c:a', 'copy'] : ['-c:a', 'aac', '-b:a', '192k']));
    }
    ffArgs.push('-movflags', '+faststart', fixedPath);

    await runCommand('ffmpeg', ffArgs);
    fs.renameSync(fixedPath, filePath);
  } catch (err) {
    fs.rmSync(fixedPath, { force: true });
    console.error('ensureUniversalMp4 skipped:', err?.message || err);
  }
}

export function formatYtDlpError(msg, fallback = 'Could not fetch video info.') {
  const text = (msg || '').trim();
  if (!text) return fallback;
  if (/redirected to the login page|rate-limit for accessing posts anonymously/i.test(text)) {
    return 'Instagram temporarily rate-limited this server request. Please try again in a moment.';
  }
  if (/you need to log in to access this content|use --cookies-from-browser or --cookies/i.test(text)) {
    return 'This Instagram content (such as Stories or private posts) requires an authenticated Instagram session on the server.';
  }
  return text;
}

export function cleanupTempFiles(prefix, tmpDir = os.tmpdir()) {
  try {
    for (const entry of fs.readdirSync(tmpDir)) {
      if (entry.startsWith(prefix)) {
        fs.rmSync(path.join(tmpDir, entry), { force: true });
      }
    }
  } catch {
    // best-effort temp cleanup
  }
}

export function getMp4FormatArgs(quality) {
  const safeQuality = MP4_QUALITIES.has(quality) ? quality : '1080';
  return [
    '-S', `res:${safeQuality}`,
    '-f', 'bv*[vcodec^=avc]+ba[acodec^=mp4a]/b[vcodec^=avc][ext=mp4]/bv*[vcodec^=avc]+ba/bv*[ext=mp4]+ba[ext=m4a]/bv*+ba/bv*/b'
  ];
}

function handleDownload(req, res, url, type, quality, maxConcurrent = MAX_CONCURRENT_DOWNLOADS) {
  if (activeDownloads >= maxConcurrent) {
    json(res, 503, { error: 'Server is busy converting other videos. Please try again shortly.' });
    return;
  }
  activeDownloads += 1;

  const isMp3 = type === 'mp3';
  const safeQuality = isMp3
    ? (MP3_QUALITIES.has(quality) ? quality : '320')
    : (MP4_QUALITIES.has(quality) ? quality : '1080');

  const id = crypto.randomUUID();
  const filePrefix = `linksave-${id}`;
  const outTemplate = path.join(os.tmpdir(), `${filePrefix}.%(ext)s`);
  const targetFile = path.join(os.tmpdir(), `${filePrefix}.${isMp3 ? 'mp3' : 'mp4'}`);

  const cached = infoCache.get(url);
  let inputArgs = [url];
  if (cached && Date.now() < cached.expiresAt && typeof cached.data?.rawJson === 'string') {
    const infoJsonPath = path.join(os.tmpdir(), `${filePrefix}.info.json`);
    fs.writeFileSync(infoJsonPath, cached.data.rawJson);
    inputArgs = ['--load-info-json', infoJsonPath];
  }

  const args = isMp3
    ? [
        ...getYtDlpBaseArgs(url, MEDIA_PROXY_FOR_DOWNLOAD),
        '--max-filesize', MAX_FILESIZE,
        '--concurrent-fragments', '4',
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', `${safeQuality}K`,
        '-o', outTemplate,
        ...inputArgs
      ]
    : [
        ...getYtDlpBaseArgs(url, MEDIA_PROXY_FOR_DOWNLOAD),
        '--max-filesize', MAX_FILESIZE,
        '--concurrent-fragments', '4',
        '--no-simulate',
        '--print', 'after_move:%(vcodec)s|%(acodec)s',
        ...getMp4FormatArgs(safeQuality),
        '--merge-output-format', 'mp4',
        '-o', outTemplate,
        ...inputArgs
      ];

  const child = spawn(YTDLP_BIN, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  let aborted = false;
  let released = false;
  let timer;

  const cleanup = () => {
    clearTimeout(timer);
    if (!released) {
      released = true;
      activeDownloads = Math.max(0, activeDownloads - 1);
    }
    cleanupTempFiles(filePrefix);
  };

  timer = setTimeout(() => {
    aborted = true;
    child.kill('SIGKILL');
    cleanup();
    if (!res.headersSent) json(res, 504, { error: 'Download timed out. Please try again.' });
  }, DOWNLOAD_TIMEOUT_MS);

  req.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
      child.kill('SIGKILL');
      cleanup();
    }
  });

  child.stdout.on('data', (d) => { stdout += d; });
  child.stderr.on('data', (d) => { stderr += d; });

  child.on('error', (err) => {
    cleanup();
    if (!res.headersSent) json(res, 500, { error: `Converter error: ${err.message}` });
  });

  child.on('close', async (code) => {
    if (aborted) return;
    if (code !== 0 || !fs.existsSync(targetFile)) {
      cleanup();
      if (!res.headersSent) {
        const lastLine = stderr.trim().split('\n').pop();
        json(res, 422, { error: formatYtDlpError(lastLine, 'Unable to convert this URL.') });
      }
      return;
    }

    if (!isMp3) {
      const codecLine = stdout.trim().split(/\r?\n/).pop() || '';
      const [vcodec, acodec] = codecLine.split('|');
      if (!isUniversalCodecPair(vcodec, acodec)) {
        await ensureUniversalMp4(targetFile);
        if (aborted) {
          cleanup();
          return;
        }
      }
    }

    const baseName = sanitizeFilename(cached?.data?.title);
    const stat = fs.statSync(targetFile);

    res.writeHead(200, {
      'Content-Type': isMp3 ? 'audio/mpeg' : 'video/mp4',
      'Content-Length': stat.size,
      'Content-Disposition': `attachment; filename="${baseName}.${isMp3 ? 'mp3' : 'mp4'}"`
    });

    const stream = fs.createReadStream(targetFile);
    stream.pipe(res);
    stream.on('close', cleanup);
    stream.on('error', cleanup);
  });
}

function signDownloadToken(url, secret) {
  const exp = Date.now() + 15 * 60_000;
  const payload = Buffer.from(JSON.stringify({ url, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyDownloadToken(token, url, secret) {
  if (!token || typeof token !== 'string') return false;
  const dot = token.indexOf('.');
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.url === url && typeof data.exp === 'number' && Date.now() < data.exp;
  } catch {
    return false;
  }
}

async function verifyTurnstileToken(token, remoteip, secret) {
  if (!token || typeof token !== 'string') return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip })
    });
    const data = await res.json();
    return Boolean(data?.success);
  } catch {
    return false;
  }
}

export function createServer({
  maxConcurrentDownloads = MAX_CONCURRENT_DOWNLOADS,
  maxConcurrentInfo = MAX_CONCURRENT_INFO,
  fetchInfoFn = runYtDlpJson,
  turnstileSecret = TURNSTILE_SECRET_KEY,
  verifyTurnstileFn = verifyTurnstileToken
} = {}) {
  return http.createServer(async (req, res) => {
    setCors(req, res);
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (reqUrl.pathname === '/health') {
      json(res, 200, { ok: true });
      return;
    }

    const ip = getClientIp(req);

    if (reqUrl.pathname === '/api/info' && req.method === 'GET') {
      const url = validatePublicUrl(reqUrl.searchParams.get('url'));
      if (!url) {
        json(res, 400, { error: 'Please provide a valid public http/https URL.' });
        return;
      }

      if (turnstileSecret) {
        const cfToken = reqUrl.searchParams.get('cfToken') || req.headers['x-turnstile-token'];
        const ok = await verifyTurnstileFn(cfToken, ip, turnstileSecret);
        if (!ok) {
          json(res, 403, { error: 'Security check failed. Please complete the captcha and try again.' });
          return;
        }
      }

      const withToken = (data) => {
        const { rawJson: _rawJson, ...publicData } = data;
        return turnstileSecret ? { ...publicData, downloadToken: signDownloadToken(url, turnstileSecret) } : publicData;
      };

      const cached = infoCache.get(url);
      if (cached && Date.now() < cached.expiresAt) {
        json(res, 200, withToken(cached.data));
        return;
      }

      let pending = inFlightInfo.get(url);
      if (!pending) {
        if (activeInfoLookups >= maxConcurrentInfo) {
          json(res, 503, { error: 'Server is busy fetching video info. Please try again shortly.' });
          return;
        }
        activeInfoLookups += 1;
        pending = (async () => {
          try {
            const data = await fetchInfoFn(url);
            if (infoCache.size >= 200) infoCache.delete(infoCache.keys().next().value);
            infoCache.set(url, { data, expiresAt: Date.now() + 300_000 });
            return data;
          } finally {
            inFlightInfo.delete(url);
            activeInfoLookups = Math.max(0, activeInfoLookups - 1);
          }
        })();
        inFlightInfo.set(url, pending);
      }

      try {
        const data = await pending;
        json(res, 200, withToken(data));
      } catch (err) {
        json(res, 422, { error: formatYtDlpError(err?.message) });
      }
      return;
    }

    if (reqUrl.pathname === '/api/download' && req.method === 'GET') {
      const url = validatePublicUrl(reqUrl.searchParams.get('url'));
      if (!url) {
        json(res, 400, { error: 'Please provide a valid public http/https URL.' });
        return;
      }

      if (turnstileSecret) {
        const dlToken = reqUrl.searchParams.get('downloadToken');
        const cfToken = reqUrl.searchParams.get('cfToken') || req.headers['x-turnstile-token'];
        const validDl = verifyDownloadToken(dlToken, url, turnstileSecret);
        const validCf = !validDl && cfToken ? await verifyTurnstileFn(cfToken, ip, turnstileSecret) : false;
        if (!validDl && !validCf) {
          json(res, 403, { error: 'Security check failed. Please complete the captcha and try again.' });
          return;
        }
      }

      const type = reqUrl.searchParams.get('type') === 'mp3' ? 'mp3' : 'mp4';
      const quality = reqUrl.searchParams.get('quality') || (type === 'mp3' ? '320' : '1080');
      handleDownload(req, res, url, type, quality, maxConcurrentDownloads);
      return;
    }

    json(res, 404, { error: 'Not found' });
  });
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('index.js')) {
  cleanupTempFiles('linksave-');
  const server = createServer().listen(PORT, () => {
    console.log(`LinkSaves API listening on port ${PORT}`);
  });
  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}
