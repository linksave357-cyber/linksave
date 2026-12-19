<script>
  import Downloader from './Downloader.svelte';
  import { Sparkles } from 'lucide-svelte';
</script>

<section id="hero" class="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden">
  <div class="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none"></div>
  <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/20 via-indigo-600/20 to-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
    <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-blue-400 text-xs sm:text-sm font-medium mb-6 shadow-md backdrop-blur-sm animate-fade-in">
      <Sparkles class="w-4 h-4 text-blue-400" />
      <span class="text-slate-300">Save Videos. Simply.</span>
      <span class="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
    </div>

    <h1 class="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight max-w-4xl mx-auto leading-[1.15]">
      SOCIAL VIDEO SAVER &amp; <br class="hidden sm:block" />
      <span class="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
        CREATOR MEDIA UTILITY
      </span>
    </h1>

    <p class="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
      Archive and convert your public social clips from Instagram Reels, TikTok, Facebook, Pinterest, and LinkedIn into universal MP4 video or MP3 audio.
    </p>

    <div class="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs sm:text-sm font-semibold text-slate-200">
      <a href="/instagram-reels-downloader/" class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-pink-500/50 transition-colors">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="ig-hero-grad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#f09433"/>
              <stop offset="25%" stop-color="#e6683c"/>
              <stop offset="50%" stop-color="#dc2743"/>
              <stop offset="75%" stop-color="#cc2366"/>
              <stop offset="100%" stop-color="#bc1888"/>
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#ig-hero-grad)"/>
          <rect x="6" y="6" width="12" height="12" rx="3.5" fill="none" stroke="#fff" stroke-width="1.8"/>
          <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" stroke-width="1.8"/>
          <circle cx="15.8" cy="8.2" r="0.9" fill="#fff"/>
        </svg>
        <span>Instagram</span>
      </a>
      <a href="/facebook-video-downloader/" class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 transition-colors">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="12" fill="#1877F2"/>
          <path d="M16.67 15.47l.53-3.47h-3.33V9.75c0-.95.46-1.87 1.96-1.87H17.3V4.92s-1.38-.24-2.7-.24c-2.75 0-4.55 1.67-4.55 4.69V12H7.04v3.47h3.01v8.39a12.1 12.1 0 0 0 3.72 0v-8.39h2.9z" fill="#fff"/>
        </svg>
        <span>Facebook</span>
      </a>
      <a href="/linkedin-video-downloader/" class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-sky-500/50 transition-colors">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <rect width="24" height="24" rx="4" fill="#0A66C2"/>
          <path d="M7.5 19H4.6V9.7h2.9V19zM6.05 8.45a1.68 1.68 0 1 1 0-3.36 1.68 1.68 0 0 1 0 3.36zM19.4 19h-2.9v-4.53c0-1.08-.02-2.47-1.5-2.47-1.51 0-1.74 1.18-1.74 2.39V19h-2.9V9.7h2.78v1.27h.04c.39-.73 1.33-1.5 2.74-1.5 2.93 0 3.48 1.93 3.48 4.44V19z" fill="#fff"/>
        </svg>
        <span>LinkedIn</span>
      </a>
      <a href="/tiktok-video-downloader-no-watermark/" class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400/50 transition-colors">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" fill="#25F4EE" transform="translate(-0.7,-0.7)"/>
          <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" fill="#FE2C55" transform="translate(0.7,0.7)"/>
          <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" fill="#fff"/>
        </svg>
        <span>TikTok</span>
      </a>
      <a href="/pinterest-video-downloader/" class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-rose-500/50 transition-colors">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="12" fill="#E60023"/>
          <path d="M12.2 5.2C8.3 5.2 6.3 7.8 6.3 10.6c0 1.3.7 2.9 1.8 3.4.2.1.3 0 .3-.2l.3-1.1c0-.1 0-.2-.1-.3-.4-.4-.6-1.1-.6-1.8 0-1.8 1.4-3.5 3.7-3.5 2 0 3.3 1.3 3.3 3.2 0 2.2-1.1 3.7-2.5 3.7-.8 0-1.4-.7-1.2-1.5.2-.9.7-1.9.7-2.6 0-.6-.3-1.1-1-1.1-.8 0-1.4.8-1.4 1.9 0 .7.2 1.2.2 1.2l-1 4.1c-.2 1-.1 2.2 0 2.5 0 .1.1.1.2 0 .1-.1 1.1-1.5 1.4-2.5l.5-1.9c.3.5 1.1.9 1.9.9 2.5 0 4.3-2.3 4.3-5.3 0-2.8-2.4-4.9-5.6-4.9z" fill="#fff"/>
        </svg>
        <span>Pinterest</span>
      </a>
    </div>

    <div class="mt-10">
      <Downloader />
    </div>
  </div>
</section>
