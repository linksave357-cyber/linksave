// LinkSave Browser Extension - Content Script
// Injects 'Download' button on YouTube & Instagram, downloads directly from the browser when possible,
// and falls back to linksaves.com for ciphered or muxed (1080p/MP3) streams.

(function () {
  'use strict';

  const SVG_ICON = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" x2="12" y1="15" y2="3"/>
    </svg>
  `;

  function sanitizeName(name, ext = 'mp4') {
    const clean = (name || 'linksave-video').replace(/[^\w\s.-]/g, '').replace(/\s+/g, '_').slice(0, 80);
    return `${clean || 'linksave-video'}.${ext}`;
  }

  /** Extract balanced JSON object starting at '{' after a marker in script text. */
  function extractJsonObject(text, marker) {
    const idx = text.indexOf(marker);
    if (idx === -1) return null;
    const start = text.indexOf('{', idx + marker.length);
    if (start === -1) return null;

    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === '\\') escaped = true;
        else if (ch === '"') inString = false;
      } else {
        if (ch === '"') inString = true;
        else if (ch === '{') depth++;
        else if (ch === '}') {
          depth--;
          if (depth === 0) {
            try {
              return JSON.parse(text.slice(start, i + 1));
            } catch {
              return null;
            }
          }
        }
      }
    }
    return null;
  }

  function tryYouTubeDirectMedia() {
    for (const script of document.scripts) {
      const txt = script.textContent || '';
      if (!txt.includes('ytInitialPlayerResponse')) continue;
      const data = extractJsonObject(txt, 'ytInitialPlayerResponse =');
      if (!data?.streamingData?.formats) continue;

      const formats = data.streamingData.formats
        .filter((f) => typeof f.url === 'string' && f.url.startsWith('http'))
        .sort((a, b) => (b.height || 0) - (a.height || 0));

      if (formats.length > 0) {
        const title = data.videoDetails?.title || document.title.replace(/ - YouTube$/, '');
        return { url: formats[0].url, filename: sanitizeName(title, 'mp4') };
      }
    }
    return null;
  }

  function tryInstagramDirectMedia() {
    const videos = Array.from(document.querySelectorAll('video'));
    for (const video of videos) {
      const src = video.currentSrc || video.src || '';
      if (src && /^https?:\/\//i.test(src)) {
        return { url: src, filename: sanitizeName('instagram-reel', 'mp4') };
      }
    }
    const ogVideo = document.querySelector('meta[property="og:video:secure_url"], meta[property="og:video"]');
    const metaUrl = ogVideo?.getAttribute('content') || '';
    if (/^https?:\/\//i.test(metaUrl)) {
      return { url: metaUrl, filename: sanitizeName('instagram-reel', 'mp4') };
    }
    return null;
  }

  function downloadOrFallback(btn, media, fallbackUrl, labelText) {
    if (!media) {
      window.open(fallbackUrl, '_blank');
      return;
    }

    const labelSpan = btn.querySelector('span');
    if (labelSpan) labelSpan.textContent = 'Saving...';
    btn.disabled = true;

    chrome.runtime.sendMessage(
      { action: 'download', url: media.url, filename: media.filename },
      (res) => {
        btn.disabled = false;
        if (chrome.runtime.lastError || !res?.ok) {
          if (labelSpan && labelText) labelSpan.textContent = labelText;
          window.open(fallbackUrl, '_blank');
          return;
        }
        if (labelSpan) {
          labelSpan.textContent = 'Saved!';
          setTimeout(() => {
            if (labelText) labelSpan.textContent = labelText;
          }, 2000);
        }
      }
    );
  }

  // --- YOUTUBE INJECTION ---
  function injectYouTubeButton() {
    const isWatchPage = window.location.pathname.startsWith('/watch');
    const isShortsPage = window.location.pathname.startsWith('/shorts');

    if (isWatchPage) {
      if (document.getElementById('linksave-yt-download-btn')) return;

      const targetContainer =
        document.querySelector('#actions #top-level-buttons-computed') ||
        document.querySelector('#actions-inner #menu') ||
        document.querySelector('#actions ytd-menu-renderer');

      if (!targetContainer) return;

      const btn = document.createElement('button');
      btn.id = 'linksave-yt-download-btn';
      btn.className = 'linksave-yt-btn';
      btn.innerHTML = `${SVG_ICON}<span>Download</span>`;
      btn.title = 'Download HD Video or MP3 with LinkSave';

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const fallback = `https://linksaves.com/youtube-video-downloader/?url=${encodeURIComponent(window.location.href)}`;
        downloadOrFallback(btn, tryYouTubeDirectMedia(), fallback, 'Download');
      });

      targetContainer.appendChild(btn);
    } else if (isShortsPage) {
      const activeShort =
        document.querySelector('ytd-reel-video-renderer[is-active]') ||
        document.querySelector('ytd-reel-video-renderer');
      if (!activeShort) return;

      const actionsBar = activeShort.querySelector('#actions');
      if (!actionsBar || actionsBar.querySelector('.linksave-shorts-btn')) return;

      const btn = document.createElement('button');
      btn.className = 'linksave-shorts-btn';
      btn.innerHTML = SVG_ICON;
      btn.title = 'Download Short with LinkSave';

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const fallback = `https://linksaves.com/youtube-shorts-downloader/?url=${encodeURIComponent(window.location.href)}`;
        downloadOrFallback(btn, tryYouTubeDirectMedia(), fallback, null);
      });

      actionsBar.appendChild(btn);
    }
  }

  // --- INSTAGRAM INJECTION ---
  function injectInstagramButton() {
    const isReelOrPost =
      window.location.pathname.startsWith('/reel/') ||
      window.location.pathname.startsWith('/p/') ||
      window.location.pathname.startsWith('/reels/');

    if (!isReelOrPost) return;
    if (document.getElementById('linksave-ig-download-btn')) return;

    const actionSection =
      document.querySelector('section._aamu') ||
      document.querySelector('section:has(svg[aria-label*="Like"])') ||
      document.querySelector('section:has(svg[aria-label*="Share"])') ||
      document.querySelector('article section');

    if (!actionSection) return;

    const btn = document.createElement('button');
    btn.id = 'linksave-ig-download-btn';
    btn.className = 'linksave-ig-btn';
    btn.innerHTML = `${SVG_ICON}<span>Save Reel</span>`;
    btn.title = 'Download Instagram Reel with LinkSave';

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const fallback = `https://linksaves.com/instagram-reels-downloader/?url=${encodeURIComponent(window.location.href)}`;
      downloadOrFallback(btn, tryInstagramDirectMedia(), fallback, 'Save Reel');
    });

    actionSection.appendChild(btn);
  }

  function handlePageUpdates() {
    const host = window.location.hostname;
    if (host.includes('youtube.com')) {
      injectYouTubeButton();
    } else if (host.includes('instagram.com')) {
      injectInstagramButton();
    }
  }

  const observer = new MutationObserver(() => {
    handlePageUpdates();
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
    handlePageUpdates();
  } else {
    window.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, { childList: true, subtree: true });
      handlePageUpdates();
    });
  }
})();
