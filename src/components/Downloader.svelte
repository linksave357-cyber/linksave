<script>
  import { onMount } from "svelte";
  import {
    Sparkles,
    Download,
    ClipboardPaste,
    Loader2,
    AlertCircle,
    ShieldAlert,
    Music,
    Video,
    X
  } from "lucide-svelte";
  import { CONFIG } from "../lib/config.js";

  /** @type {'mp3' | 'mp4'} */
  export let defaultFormat = "mp4";

  const apiBase = CONFIG.apiUrl;

  let videoUrl = "";
  /** @type {'mp3' | 'mp4'} */
  let format = defaultFormat;
  let quality = defaultFormat === "mp3" ? "320" : "1080";

  let isLoading = false;
  let isDownloading = false;
  let errorMessage = "";
  /** @type {{ title: string; thumbnail: string; duration: number; uploader: string; extractor: string; downloadToken?: string; directFormats?: { height: number; url: string }[] } | null} */
  let mediaInfo = null;
  let cfToken = "";
  let downloadToken = "";
  /** @type {HTMLDivElement | null} */
  let turnstileContainer = null;
  /** @type {any} */
  let turnstileWidgetId = null;

  /** @type {any} */
  let deferredPrompt = null;
  let isInstalled = false;
  let showIosInstructions = false;
  let isEdgeUser = false;

  const mp4Qualities = [
    { value: "2160", label: "4K Ultra HD (2160p)" },
    { value: "1080", label: "1080p Full HD" },
    { value: "720", label: "720p HD" },
    { value: "480", label: "480p SD" },
    { value: "360", label: "360p Light" }
  ];

  const mp3Qualities = [
    { value: "320", label: "320 kbps (Studio)" },
    { value: "256", label: "256 kbps (High)" },
    { value: "192", label: "192 kbps (Standard)" },
    { value: "128", label: "128 kbps (Compact)" }
  ];

  /** @param {'mp3' | 'mp4'} nextFormat */
  function setFormat(nextFormat) {
    format = nextFormat;
    quality = nextFormat === "mp3" ? "320" : "1080";
  }

  /** @param {number} secs */
  function formatDuration(secs) {
    if (!secs || secs <= 0) return "";
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    return h > 0
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${m}:${String(s).padStart(2, "0")}`;
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        videoUrl = text.trim();
        errorMessage = "";
      }
    } catch {
      errorMessage = "Clipboard permission denied. Please paste the link manually (Ctrl+V).";
    }
  }

  function clearInput() {
    videoUrl = "";
    mediaInfo = null;
    downloadToken = "";
    errorMessage = "";
  }

  async function handleSubmit() {
    errorMessage = "";
    mediaInfo = null;
    downloadToken = "";

    const trimmed = videoUrl.trim();
    if (!/^https?:\/\/[^\s]+/i.test(trimmed)) {
      errorMessage = "Please paste a valid video URL starting with https:// or http://.";
      return;
    }

    if (CONFIG.turnstileSiteKey && !cfToken) {
      errorMessage = "Please complete the security check before converting.";
      return;
    }

    isLoading = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 50_000);

    try {
      const tokenParam = cfToken ? `&cfToken=${encodeURIComponent(cfToken)}` : "";
      const res = await fetch(`${apiBase}/api/info?url=${encodeURIComponent(trimmed)}${tokenParam}`, {
        signal: controller.signal
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server returned ${res.status}`);
      }
      mediaInfo = data;
      downloadToken = data.downloadToken || "";
      window.umami?.track("fetch_info", { platform: data.extractor || "unknown" });
    } catch (err) {
      if (err?.name === "AbortError") {
        errorMessage = "Request timed out. Please try again.";
      } else {
        errorMessage = err?.message || "Unable to reach the converter API. Please try again shortly.";
      }
    } finally {
      clearTimeout(timeout);
      isLoading = false;
      if (typeof window !== "undefined" && window.turnstile && turnstileWidgetId !== null) {
        window.turnstile.reset(turnstileWidgetId);
        cfToken = "";
      }
    }
  }

  $: downloadHref = mediaInfo
    ? `${apiBase}/api/download?url=${encodeURIComponent(videoUrl.trim())}&type=${format}&quality=${quality}${downloadToken ? `&downloadToken=${encodeURIComponent(downloadToken)}` : ""}`
    : "";

  function triggerBlobDownload(blob, filename) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  function buildFallbackName() {
    const cleanTitle = (mediaInfo?.title || "media").replace(/[^\w\s.-]/g, "").replace(/\s+/g, "_").slice(0, 30).replace(/[._-]+$/, "");
    return `linksaves_${cleanTitle || "media"}.${format}`;
  }

  async function tryDirectCdnDownload() {
    if (format !== "mp4" || !Array.isArray(mediaInfo?.directFormats) || mediaInfo.directFormats.length === 0) {
      return false;
    }
    const maxHeight = Number(quality) || 1080;
    const match = mediaInfo.directFormats.find((f) => f.height <= maxHeight) || mediaInfo.directFormats[0];
    if (!match?.url) return false;
    try {
      const res = await fetch(match.url);
      if (!res.ok) return false;
      const blob = await res.blob();
      if (!blob || blob.size === 0) return false;
      triggerBlobDownload(blob, buildFallbackName());
      return true;
    } catch {
      return false;
    }
  }

  async function handleDownload() {
    if (!downloadHref || isDownloading) return;
    isDownloading = true;
    errorMessage = "";
    try {
      const trackDownload = () => {
        window.umami?.track("download", {
          type: format,
          quality,
          platform: mediaInfo?.extractor || "unknown"
        });
      };

      if (await tryDirectCdnDownload()) {
        trackDownload();
        return;
      }

      const res = await fetch(downloadHref);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Download failed (${res.status})`);
      }
      const blob = await res.blob();
      const cd = res.headers.get("content-disposition") || "";
      const match = cd.match(/filename="([^"]+)"/i);
      const filename = match ? match[1] : buildFallbackName();
      triggerBlobDownload(blob, filename);
      trackDownload();
    } catch (err) {
      errorMessage = err?.message || "Failed to download file. Please try again.";
    } finally {
      isDownloading = false;
    }
  }

  onMount(() => {
    if (typeof window !== "undefined") {
      isEdgeUser = /Edg\//i.test(navigator.userAgent);
      const params = new URLSearchParams(window.location.search);
      const rawUrl = params.get("url") || "";
      const rawText = params.get("text") || "";
      const rawTitle = params.get("title") || "";

      if (rawUrl && /^https?:\/\//i.test(rawUrl.trim())) {
        videoUrl = rawUrl.trim();
      } else {
        const match = `${rawText} ${rawTitle}`.match(/https?:\/\/[^\s]+/i);
        if (match) videoUrl = match[0];
      }

      if (videoUrl) {
        handleSubmit();
      }

      if (
        window.matchMedia("(display-mode: standalone)").matches ||
        /** @type {any} */ (window.navigator).standalone === true
      ) {
        isInstalled = true;
      }

      const onBeforeInstall = (/** @type {{ preventDefault: () => void; }} */ e) => {
        e.preventDefault();
        deferredPrompt = e;
      };

      const onAppInstalled = () => {
        isInstalled = true;
        deferredPrompt = null;
      };

      window.addEventListener("beforeinstallprompt", onBeforeInstall);
      window.addEventListener("appinstalled", onAppInstalled);

      if (CONFIG.turnstileSiteKey && turnstileContainer) {
        const renderTurnstile = () => {
          if (window.turnstile && turnstileContainer && turnstileWidgetId === null) {
            turnstileWidgetId = window.turnstile.render(turnstileContainer, {
              sitekey: CONFIG.turnstileSiteKey,
              theme: "dark",
              callback: (/** @type {string} */ token) => {
                cfToken = token;
              },
              "expired-callback": () => {
                cfToken = "";
              },
              "error-callback": () => {
                cfToken = "";
              }
            });
          }
        };

        if (window.turnstile) {
          renderTurnstile();
        } else if (!document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) {
          const script = document.createElement("script");
          script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
          script.async = true;
          script.defer = true;
          script.onload = renderTurnstile;
          document.head.appendChild(script);
        }
      }

      return () => {
        window.removeEventListener("beforeinstallprompt", onBeforeInstall);
        window.removeEventListener("appinstalled", onAppInstalled);
        if (window.turnstile && turnstileWidgetId !== null) {
          window.turnstile.remove(turnstileWidgetId);
          turnstileWidgetId = null;
        }
      };
    }
  });

  async function handleInstallClick() {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          isInstalled = true;
        }
        deferredPrompt = null;
      } catch (err) {
        console.error(err);
      }
    } else {
      showIosInstructions = !showIosInstructions;
    }
  }
</script>

<section
  id="downloader"
  class="relative max-w-4xl mx-auto px-0 sm:px-4 pt-3 sm:pt-6 pb-6 sm:pb-12 w-full"
>
  <div
    class="absolute -inset-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl blur-2xl opacity-25"
  ></div>

  <div
    class="relative bg-slate-900/90 border border-slate-800/90 rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 md:p-10 shadow-2xl backdrop-blur-xl w-full"
  >
    <div
      class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800/80"
    >
      <div class="flex items-center gap-2.5 text-left">
        <div
          class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0"
        >
          <Sparkles class="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <div>
          <h2
            class="text-sm sm:text-lg font-extrabold text-white leading-tight flex flex-wrap items-center gap-2"
          >
            <span>LinkSaves Converter</span>
            <span
              class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Native Engine</span>
            </span>
          </h2>
          <p class="text-[11px] sm:text-xs text-slate-400">
            Paste any public video link to convert to MP3 or HD MP4
          </p>
        </div>
      </div>
    </div>

    <div class="space-y-4 animate-fade-in">
      <!-- Native URL Input Form -->
      <form on:submit|preventDefault={handleSubmit} class="space-y-3">
        <div class="flex flex-col sm:flex-row gap-2.5">
          <div class="relative flex-1 flex items-center">
            <input
              type="url"
              bind:value={videoUrl}
              placeholder="Paste public social video URL (Instagram, TikTok, Facebook, X, Snapchat, Pinterest, LinkedIn...)"
              aria-label="Video URL"
              required
              class="w-full h-12 sm:h-14 pl-4 pr-24 rounded-xl bg-slate-950 border-2 border-blue-500/60 hover:border-blue-400/80 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/25 shadow-[0_0_20px_rgba(59,130,246,0.18)] focus:shadow-[0_0_28px_rgba(59,130,246,0.32)] text-sm sm:text-base text-white placeholder-slate-400 outline-none transition"
            />
            <div class="absolute right-2 flex items-center gap-1">
              {#if videoUrl}
                <button
                  type="button"
                  on:click={clearInput}
                  aria-label="Clear URL"
                  class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <X class="w-4 h-4" />
                </button>
              {:else}
                <button
                  type="button"
                  on:click={pasteFromClipboard}
                  class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/30 text-blue-200 text-xs font-semibold transition cursor-pointer"
                >
                  <ClipboardPaste class="w-3.5 h-3.5" />
                  <span>Paste</span>
                </button>
              {/if}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            class="h-12 sm:h-14 px-6 sm:px-8 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-600/25 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {#if isLoading}
              <Loader2 class="w-4 h-4 animate-spin" />
              <span>Fetching...</span>
            {:else}
              <Download class="w-4 h-4" />
              <span>Convert</span>
            {/if}
          </button>
        </div>

        <!-- Format & Quality Controls -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/80 border border-slate-800">
            <button
              type="button"
              on:click={() => setFormat("mp4")}
              class="py-2 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer {format === 'mp4'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'}"
            >
              <Video class="w-4 h-4" />
              <span>MP4 Video</span>
            </button>
            <button
              type="button"
              on:click={() => setFormat("mp3")}
              class="py-2 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer {format === 'mp3'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-white'}"
            >
              <Music class="w-4 h-4" />
              <span>MP3 Audio</span>
            </button>
          </div>

          <select
            bind:value={quality}
            aria-label="Select quality"
            class="h-10 sm:h-auto px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs sm:text-sm font-semibold text-slate-200 focus:border-blue-500 outline-none cursor-pointer"
          >
            {#each format === "mp3" ? mp3Qualities : mp4Qualities as opt}
              <option value={opt.value}>{opt.label}</option>
            {/each}
          </select>
        </div>

        {#if CONFIG.turnstileSiteKey}
          <div class="flex justify-center pt-1">
            <div bind:this={turnstileContainer}></div>
          </div>
        {/if}
      </form>

      <!-- Error State -->
      {#if errorMessage}
        <div
          role="alert"
          class="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs sm:text-sm flex items-start gap-2.5 text-left"
        >
          <AlertCircle class="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      {/if}

      <!-- Result / Direct Download Card -->
      {#if mediaInfo}
        <div class="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row items-center gap-4 text-left animate-fade-in">
          {#if mediaInfo.thumbnail}
            <img
              src={mediaInfo.thumbnail}
              alt={mediaInfo.title}
              class="w-full sm:w-40 h-28 object-cover rounded-xl border border-slate-800 shrink-0"
            />
          {/if}
          <div class="flex-1 min-w-0 w-full space-y-1.5">
            <h3 class="text-sm sm:text-base font-bold text-white line-clamp-2">
              {mediaInfo.title}
            </h3>
            <div class="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              {#if mediaInfo.extractor}
                <span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-semibold">
                  {mediaInfo.extractor}
                </span>
              {/if}
              {#if mediaInfo.duration}
                <span>Duration: {formatDuration(mediaInfo.duration)}</span>
              {/if}
              <span>• {format.toUpperCase()} ({quality}{format === "mp3" ? "kbps" : "p"})</span>
            </div>
          </div>
          <button
            type="button"
            on:click={handleDownload}
            disabled={isDownloading}
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/25 active:scale-95 transition shrink-0 cursor-pointer"
          >
            {#if isDownloading}
              <Loader2 class="w-4 h-4 animate-spin" />
              <span>Downloading...</span>
            {:else}
              <Download class="w-4 h-4" />
              <span>Download {format.toUpperCase()}</span>
            {/if}
          </button>
        </div>
      {/if}

      <!-- Install LinkSaves as App Banner (<1mb size only) -->
      {#if !isInstalled}
        <div
          class="mt-3 p-4 sm:p-5 rounded-2xl bg-black/70 border border-slate-800 shadow-xl text-left transition-all"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 class="text-white font-bold text-sm sm:text-base tracking-tight">
              Install LinkSaves as App (<span class="text-emerald-400">&lt;1mb</span> size only)
            </h3>
            <button
              type="button"
              on:click={handleInstallClick}
              class="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-900/30 transition-all cursor-pointer shrink-0"
            >
              Add to Home Screen
            </button>
          </div>

          <div class="border-t border-slate-800/80 my-3"></div>

          <p class="text-slate-400 text-xs sm:text-sm leading-relaxed">
            Install LinkSaves on your device for instant access, a full-screen experience, and faster loading times without opening your browser.
          </p>

          {#if showIosInstructions}
            <div
              class="mt-3 p-3 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-300 flex items-start gap-2.5 animate-fade-in"
            >
              <span class="text-emerald-400 text-base leading-none">📱</span>
              <div>
                <span class="font-semibold text-white">How to Install:</span>
                Tap your browser menu (or the <strong class="text-white">Share</strong> button in Safari), then select <strong class="text-emerald-400">"Add to Home Screen"</strong>.
              </div>
            </div>
          {/if}
        </div>
      {/if}

      <!-- Detected Microsoft Edge Callout Banner -->
      {#if isEdgeUser}
        <div
          class="mt-3 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-950/70 via-slate-900/90 to-indigo-950/70 border border-blue-500/40 shadow-xl text-left transition-all"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0">
                <svg class="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" x2="12" y1="15" y2="3"/>
                </svg>
              </div>
              <div>
                <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-1">
                  Detected Microsoft Edge
                </span>
                <h3 class="text-white font-bold text-sm sm:text-base tracking-tight">
                  Download Videos with 1-Click using LinkSaves Extension
                </h3>
              </div>
            </div>

            <a
              href="https://microsoftedge.microsoft.com/addons/detail/linksave-video-audio-/ipneiigdjchdffpkailbdajdihcpgigd"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-600/30 transition-all cursor-pointer shrink-0"
            >
              <span>Get on Edge Add-ons</span>
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>

          <div class="border-t border-slate-800/80 my-3"></div>

          <p class="text-slate-400 text-xs sm:text-sm leading-relaxed">
            Adds a native "Download" button right on Instagram Reels and social videos so you never have to copy-paste URLs.
          </p>
        </div>
      {/if}
    </div>

    <div
      class="mt-4 pt-3 border-t border-slate-800/60 text-center flex items-center justify-center gap-2 text-[10px] sm:text-[11px] text-slate-400"
    >
      <ShieldAlert class="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>Notice: Please only download media you own or have explicit authorization to download.</span>
    </div>
  </div>
</section>
