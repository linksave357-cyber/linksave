import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number(process.env.PORT || 7860);
const YTDLP_BIN = process.env.YTDLP_BIN || 'yt-dlp';
const YT_PROXY = (process.env.YT_PROXY || '').trim();

let COOKIES_FILE = '';
if (process.env.YT_COOKIES_B64) {
  COOKIES_FILE = path.join(os.tmpdir(), 'linksave-yt-cookies.txt');
  fs.writeFileSync(COOKIES_FILE, Buffer.from(process.env.YT_COOKIES_B64.trim(), 'base64').toString('utf8'));
} else if (process.env.YT_COOKIES) {
  COOKIES_FILE = path.join(os.tmpdir(), 'linksave-yt-cookies.txt');
  fs.writeFileSync(COOKIES_FILE, process.env.YT_COOKIES);
}

export function isYouTubeUrl(raw) {
  try {
    const host = new URL(raw).hostname.toLowerCase();
    return /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(host);
  } catch {
    return false;
  }
}

function getYtDlpBaseArgs(url) {
  const args = ['--no-playlist', '--no-warnings', '--socket-timeout', '15'];
  if (isYouTubeUrl(url)) {
    if (COOKIES_FILE && fs.existsSync(COOKIES_FILE)) {
      args.push('--cookies', COOKIES_FILE);
    }
    if (YT_PROXY) {
      args.push('--proxy', YT_PROXY);
    }
  }
  return args;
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

// ponytail: in-memory rate limit & info cache; single-process ceiling, upgrade to Redis if scaled horizontally.
const rateMap = new Map();
const infoCache = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 25;
}

/** Validate public http(s) URL and block loopback/private SSRF targets. */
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
  if (
    host === 'localhost' ||
    host === '::1' ||
    host === '[::1]' ||
    host === '0.0.0.0' ||
    host.startsWith('127.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host.endsWith('.local')
  ) {
    return null;
  }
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
          extractor: data.extractor_key || ''
        });
      } catch {
        reject(new Error('Failed to parse media metadata'));
      }
    });
  });
}

function runCommand(bin, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr.trim() || `${bin} exited with code ${code}`));
    });
  });
}

/** Ensure MP4 uses universal H.264 + AAC so Windows Media Player, macOS, and iOS play it natively. */
async function ensureUniversalMp4(filePath) {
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

    const fixedPath = `${filePath}.fixed.mp4`;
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
    console.error('ensureUniversalMp4 skipped:', err?.message || err);
  }
}

function handleDownload(req, res, url, type, quality) {
  const isMp3 = type === 'mp3';
  const safeQuality = isMp3
    ? (MP3_QUALITIES.has(quality) ? quality : '320')
    : (MP4_QUALITIES.has(quality) ? quality : '1080');

  const id = crypto.randomUUID();
  const outTemplate = path.join(os.tmpdir(), `linksave-${id}.%(ext)s`);
  const targetFile = path.join(os.tmpdir(), `linksave-${id}.${isMp3 ? 'mp3' : 'mp4'}`);

  const args = isMp3
    ? [
        ...getYtDlpBaseArgs(url),
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', `${safeQuality}K`,
        '-o', outTemplate,
        url
      ]
    : [
        ...getYtDlpBaseArgs(url),
        '-f', `bv*[height<=${safeQuality}][vcodec^=avc]+ba[acodec^=mp4a]/b[height<=${safeQuality}][vcodec^=avc][ext=mp4]/bv*[height<=${safeQuality}][ext=mp4]+ba[ext=m4a]/bv*[height<=${safeQuality}]+ba/b`,
        '--merge-output-format', 'mp4',
        '-o', outTemplate,
        url
      ];

  const child = spawn(YTDLP_BIN, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  let aborted = false;

  const cleanup = () => {
    fs.rmSync(targetFile, { force: true });
  };

  req.on('close', () => {
    if (!res.writableEnded) {
      aborted = true;
      child.kill('SIGKILL');
      cleanup();
    }
  });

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
        json(res, 422, { error: stderr.split('\n').pop() || 'Unable to convert this URL.' });
      }
      return;
    }

    if (!isMp3) {
      await ensureUniversalMp4(targetFile);
      if (aborted) {
        cleanup();
        return;
      }
    }

    const cached = infoCache.get(url);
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

export function createServer() {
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

    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    if (isRateLimited(ip)) {
      json(res, 429, { error: 'Too many requests. Please wait a minute and try again.' });
      return;
    }

    if (reqUrl.pathname === '/api/info' && req.method === 'GET') {
      const url = validatePublicUrl(reqUrl.searchParams.get('url'));
      if (!url) {
        json(res, 400, { error: 'Please provide a valid public http/https URL.' });
        return;
      }

      const cached = infoCache.get(url);
      if (cached && Date.now() < cached.expiresAt) {
        json(res, 200, cached.data);
        return;
      }

      try {
        const data = await runYtDlpJson(url);
        if (infoCache.size >= 200) infoCache.clear();
        infoCache.set(url, { data, expiresAt: Date.now() + 300_000 });
        json(res, 200, data);
      } catch (err) {
        json(res, 422, { error: err.message || 'Could not fetch video info.' });
      }
      return;
    }

    if (reqUrl.pathname === '/api/download' && req.method === 'GET') {
      const url = validatePublicUrl(reqUrl.searchParams.get('url'));
      if (!url) {
        json(res, 400, { error: 'Please provide a valid public http/https URL.' });
        return;
      }
      const type = reqUrl.searchParams.get('type') === 'mp3' ? 'mp3' : 'mp4';
      const quality = reqUrl.searchParams.get('quality') || (type === 'mp3' ? '320' : '1080');
      handleDownload(req, res, url, type, quality);
      return;
    }

    json(res, 404, { error: 'Not found' });
  });
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('index.js')) {
  createServer().listen(PORT, () => {
    console.log(`LinkSaves API listening on port ${PORT}`);
  });
}
