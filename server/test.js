import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer, validatePublicUrl, isYouTubeUrl, isInstagramUrl, sanitizeFilename, getClientIp, pickDirectMp4Formats, formatYtDlpError, decodeCookiesContent, cleanupTempFiles, getMp4FormatArgs, isUniversalCodecPair } from './index.js';

// 1. Unit checks for URL / SSRF validation
assert.equal(validatePublicUrl('https://www.instagram.com/reel/abc123/'), 'https://www.instagram.com/reel/abc123/');
assert.equal(validatePublicUrl('https://www.tiktok.com/@user/video/123'), 'https://www.tiktok.com/@user/video/123');
assert.equal(validatePublicUrl('https://fb.watch/abc123/'), 'https://fb.watch/abc123/');
assert.equal(validatePublicUrl('https://pin.it/abc123'), 'https://pin.it/abc123');
assert.equal(validatePublicUrl('https://www.linkedin.com/posts/abc'), 'https://www.linkedin.com/posts/abc');
assert.equal(validatePublicUrl('https://x.com/user/status/123456'), 'https://x.com/user/status/123456');
assert.equal(validatePublicUrl('https://twitter.com/user/status/123456'), 'https://twitter.com/user/status/123456');
assert.equal(validatePublicUrl('https://www.snapchat.com/spotlight/abc123'), 'https://www.snapchat.com/spotlight/abc123');
assert.equal(validatePublicUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), null);
assert.equal(validatePublicUrl('https://localtest.me/test'), null);
assert.equal(validatePublicUrl('http://2130706433/'), null);
assert.equal(validatePublicUrl('http://[::ffff:127.0.0.1]/'), null);
assert.equal(validatePublicUrl('ftp://instagram.com/file'), null);
assert.equal(validatePublicUrl('http://localhost:7860/secret'), null);
assert.equal(validatePublicUrl('http://127.0.0.1/admin'), null);
assert.equal(validatePublicUrl('http://169.254.169.254/latest/meta-data/'), null);
assert.equal(validatePublicUrl('http://192.168.1.1/'), null);
assert.equal(validatePublicUrl('not-a-url'), null);

assert.equal(isYouTubeUrl('https://youtu.be/xJpYNmc-lko'), true);
assert.equal(isYouTubeUrl('https://www.youtube.com/watch?v=xJpYNmc-lko'), true);
assert.equal(isYouTubeUrl('https://www.instagram.com/reel/abc/'), false);
assert.equal(isYouTubeUrl('https://www.tiktok.com/@user/video/123'), false);
assert.equal(isInstagramUrl('https://www.instagram.com/reel/abc/'), true);
assert.equal(isInstagramUrl('https://www.tiktok.com/@user/video/123'), false);
assert.equal(sanitizeFilename('Aapanna Hastham!'), 'linksaves_Aapanna_Hastham');
assert.equal(sanitizeFilename('641K views 9.1K reactions .. .. .. Aapanna Hastham'), 'linksaves_641K_views_9.1K_reactions');
assert.equal(sanitizeFilename(''), 'linksaves_media');
assert.equal(getClientIp({ headers: { 'x-forwarded-for': '1.2.3.4, 203.0.113.9' }, socket: { remoteAddress: '10.0.0.1' } }), '203.0.113.9');
assert.equal(getClientIp({ headers: {}, socket: { remoteAddress: '127.0.0.1' } }), '127.0.0.1');
assert.match(
  formatYtDlpError('ERROR: [instagram:story] 123: You need to log in to access this content. Use --cookies-from-browser or --cookies'),
  /requires an authenticated Instagram session/
);
assert.match(
  formatYtDlpError('ERROR: Instagram sent an empty media response / redirected to the login page'),
  /rate-limited/
);
assert.equal(decodeCookiesContent('b3RoZXItZ2FyYmFnZQ==', ''), '');
assert.ok(decodeCookiesContent(Buffer.from('.instagram.com\tTRUE\t/\tTRUE\t1832221506\tdatr\tabc\n').toString('base64'), '').includes('.instagram.com'));
assert.deepEqual(
  pickDirectMp4Formats({
    formats: [
      { ext: 'mp4', vcodec: 'av01.0.05M', acodec: 'mp4a.40.2', height: 1080, url: 'https://cdn.example.com/av1.mp4' },
      { ext: 'mp4', vcodec: 'avc1.640028', acodec: 'mp4a.40.2', height: 720, url: 'https://cdn.example.com/720.mp4' },
      { ext: 'mp4', vcodec: 'avc1.640028', acodec: 'mp4a.40.2', height: 1080, url: 'https://cdn.example.com/1080.mp4' }
    ]
  }),
  [
    { height: 1080, url: 'https://cdn.example.com/1080.mp4' },
    { height: 720, url: 'https://cdn.example.com/720.mp4' }
  ]
);

assert.deepEqual(
  getMp4FormatArgs('360'),
  ['-S', 'res:360', '-f', 'bv*[vcodec^=avc]+ba[acodec^=mp4a]/b[vcodec^=avc][ext=mp4]/bv*[vcodec^=avc]+ba/bv*[ext=mp4]+ba[ext=m4a]/bv*+ba/bv*/b']
);
assert.equal(getMp4FormatArgs('invalid')[1], 'res:1080');
assert.equal(isUniversalCodecPair('avc1.64001E', 'mp4a.40.2'), true);
assert.equal(isUniversalCodecPair('h264', 'none'), true);
assert.equal(isUniversalCodecPair('avc1.64001E', 'NA'), false);
assert.equal(isUniversalCodecPair('vp9', 'opus'), false);

// 2. Integration checks against live HTTP server
const server = createServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  const health = await fetch(`${base}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });

  const badInfo = await fetch(`${base}/api/info?url=http://127.0.0.1/test`, {
    headers: { Origin: 'http://localhost:5174' }
  });
  assert.equal(badInfo.status, 400);
  assert.equal(badInfo.headers.get('access-control-allow-origin'), 'http://localhost:5174');
  assert.equal(badInfo.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(badInfo.headers.get('cache-control'), 'no-store');

  const badDownload = await fetch(`${base}/api/download?url=javascript:alert(1)`);
  assert.equal(badDownload.status, 400);

  const notFound = await fetch(`${base}/unknown`);
  assert.equal(notFound.status, 404);

  // 3. Concurrency cap returns 503 when saturated
  const busyServer = createServer({ maxConcurrentDownloads: 0 });
  await new Promise((resolve) => busyServer.listen(0, '127.0.0.1', resolve));
  try {
    const busyBase = `http://127.0.0.1:${busyServer.address().port}`;
    const busyRes = await fetch(`${busyBase}/api/download?url=https://www.instagram.com/reel/abc123/`);
    assert.equal(busyRes.status, 503);
  } finally {
    busyServer.close();
  }

  // 4. Turnstile gating on /api/info and /api/download
  const gatedServer = createServer({
    turnstileSecret: 'test-secret-key',
    maxConcurrentDownloads: 0,
    verifyTurnstileFn: async (token) => token === 'valid-cf-token'
  });
  await new Promise((resolve) => gatedServer.listen(0, '127.0.0.1', resolve));
  try {
    const gatedBase = `http://127.0.0.1:${gatedServer.address().port}`;
    const blockedInfo = await fetch(`${gatedBase}/api/info?url=https://www.instagram.com/reel/abc123/`);
    assert.equal(blockedInfo.status, 403);

    const blockedDl = await fetch(`${gatedBase}/api/download?url=https://www.instagram.com/reel/abc123/`);
    assert.equal(blockedDl.status, 403);

    const allowedDl = await fetch(`${gatedBase}/api/download?url=https://www.instagram.com/reel/abc123/&cfToken=valid-cf-token`);
    // Passes Turnstile gate and hits maxConcurrentDownloads=0 (503) instead of 403
    assert.equal(allowedDl.status, 503);
  } finally {
    gatedServer.close();
  }

  // 5. Temp file prefix cleanup removes partial/fixed files without touching others
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'linksave-test-'));
  try {
    fs.writeFileSync(path.join(tmpDir, 'linksave-abc.mp4'), 'a');
    fs.writeFileSync(path.join(tmpDir, 'linksave-abc.mp4.part'), 'b');
    fs.writeFileSync(path.join(tmpDir, 'linksave-abc.mp4.fixed.mp4'), 'c');
    fs.writeFileSync(path.join(tmpDir, 'other-file.mp4'), 'keep');
    cleanupTempFiles('linksave-abc', tmpDir);
    assert.deepEqual(fs.readdirSync(tmpDir), ['other-file.mp4']);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 6. /api/info in-flight deduplication + concurrency limit
  let infoCalls = 0;
  let releaseInfo;
  const infoGate = new Promise((r) => { releaseInfo = r; });
  const infoServer = createServer({
    maxConcurrentInfo: 1,
    fetchInfoFn: async (url) => {
      infoCalls += 1;
      await infoGate;
      return { title: `Video ${url}`, thumbnail: '', duration: 10, uploader: '', extractor: 'Test', directFormats: [], rawJson: '{"secret":"internal"}' };
    }
  });
  await new Promise((resolve) => infoServer.listen(0, '127.0.0.1', resolve));
  try {
    const infoBase = `http://127.0.0.1:${infoServer.address().port}`;
    const p1 = fetch(`${infoBase}/api/info?url=https://www.instagram.com/reel/dedup1/`);
    const p2 = fetch(`${infoBase}/api/info?url=https://www.instagram.com/reel/dedup1/`);
    await new Promise((r) => setTimeout(r, 20));
    const busyInfo = await fetch(`${infoBase}/api/info?url=https://www.instagram.com/reel/other2/`);
    assert.equal(busyInfo.status, 503);
    releaseInfo();
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    const body1 = await r1.json();
    assert.equal('rawJson' in body1, false);
    assert.equal(infoCalls, 1);
  } finally {
    infoServer.close();
  }

  console.log('server/test.js: all checks passed');
} finally {
  server.close();
}
