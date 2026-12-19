<script>
  import Downloader from './Downloader.svelte';
  import PlatformLogo from './PlatformLogo.svelte';
  import { Sparkles } from 'lucide-svelte';

  const heroPlatforms = [
    { id: 'instagram', label: 'Instagram', url: '/instagram-reels-downloader/', hover: 'hover:border-pink-500/50' },
    { id: 'facebook', label: 'Facebook', url: '/facebook-video-downloader/', hover: 'hover:border-blue-500/50' },
    { id: 'linkedin', label: 'LinkedIn', url: '/linkedin-video-downloader/', hover: 'hover:border-sky-500/50' },
    { id: 'tiktok', label: 'TikTok', url: '/tiktok-video-downloader-no-watermark/', hover: 'hover:border-cyan-400/50' },
    { id: 'pinterest', label: 'Pinterest', url: '/pinterest-video-downloader/', hover: 'hover:border-rose-500/50' },
    { id: 'x', label: 'X (Twitter)', url: '/x-video-downloader/', hover: 'hover:border-slate-400/60' },
    { id: 'snapchat', label: 'Snapchat', url: '/snapchat-video-downloader/', hover: 'hover:border-yellow-400/60' }
  ];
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
      {#each heroPlatforms as item}
        <a href={item.url} class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 {item.hover} transition-colors">
          <PlatformLogo platform={item.id} className="w-4 h-4 shrink-0" />
          <span>{item.label}</span>
        </a>
      {/each}
    </div>

    <div class="mt-10">
      <Downloader />
    </div>
  </div>
</section>
