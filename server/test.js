import assert from 'node:assert/strict';
import { createServer, validatePublicUrl, isYouTubeUrl, sanitizeFilename } from './index.js';

// 1. Unit checks for URL / SSRF validation
assert.equal(validatePublicUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
assert.equal(validatePublicUrl('ftp://example.com/file'), null);
assert.equal(validatePublicUrl('http://localhost:7860/secret'), null);
assert.equal(validatePublicUrl('http://127.0.0.1/admin'), null);
assert.equal(validatePublicUrl('http://169.254.169.254/latest/meta-data/'), null);
assert.equal(validatePublicUrl('http://192.168.1.1/'), null);
assert.equal(validatePublicUrl('not-a-url'), null);

assert.equal(isYouTubeUrl('https://youtu.be/xJpYNmc-lko'), true);
assert.equal(isYouTubeUrl('https://www.youtube.com/watch?v=xJpYNmc-lko'), true);
assert.equal(isYouTubeUrl('https://www.instagram.com/reel/abc/'), false);
assert.equal(isYouTubeUrl('https://www.tiktok.com/@user/video/123'), false);
assert.equal(sanitizeFilename('Aapanna Hastham!'), 'linksaves_Aapanna_Hastham');
assert.equal(sanitizeFilename('641K views 9.1K reactions .. .. .. Aapanna Hastham'), 'linksaves_641K_views_9.1K_reactions');
assert.equal(sanitizeFilename(''), 'linksaves_media');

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

  const badDownload = await fetch(`${base}/api/download?url=javascript:alert(1)`);
  assert.equal(badDownload.status, 400);

  const notFound = await fetch(`${base}/unknown`);
  assert.equal(notFound.status, 404);

  console.log('server/test.js: all checks passed');
} finally {
  server.close();
}
