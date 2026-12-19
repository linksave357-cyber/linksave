<script>
  import { CheckCircle2, ShieldAlert } from 'lucide-svelte';
  import PlatformLogo from './PlatformLogo.svelte';

  const platforms = [
    { id: 'instagram', name: 'Instagram Reels', tag: 'Reels & Posts', bgColor: 'bg-pink-500/10 border-pink-500/20 text-pink-400', formats: '1080p H.264 MP4', url: '/instagram-reels-downloader/' },
    { id: 'tiktok', name: 'TikTok', tag: 'No Watermark', bgColor: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400', formats: 'HD Video & MP3', url: '/tiktok-video-downloader-no-watermark/' },
    { id: 'facebook', name: 'Facebook', tag: 'Public Videos', bgColor: 'bg-blue-600/10 border-blue-600/20 text-blue-400', formats: 'HD & SD MP4', url: '/facebook-video-downloader/' },
    { id: 'pinterest', name: 'Pinterest', tag: 'Idea Pins', bgColor: 'bg-rose-600/10 border-rose-600/20 text-rose-400', formats: 'Pin Clips & GIF', url: '/pinterest-video-downloader/' },
    { id: 'linkedin', name: 'LinkedIn', tag: 'Feed Videos', bgColor: 'bg-sky-600/10 border-sky-600/20 text-sky-400', formats: 'HD MP4 Posts', url: '/linkedin-video-downloader/' },
    { id: 'x', name: 'X (Twitter)', tag: 'Public Posts', bgColor: 'bg-slate-700/30 border-slate-500/30 text-slate-200', formats: 'HD MP4 & MP3', url: '/x-video-downloader/' },
    { id: 'snapchat', name: 'Snapchat', tag: 'Spotlight', bgColor: 'bg-yellow-400/10 border-yellow-400/20 text-yellow-300', formats: 'HD MP4 & MP3', url: '/snapchat-video-downloader/' },
    { id: 'about', name: 'About LinkSaves', tag: 'Mission & Trust', bgColor: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400', formats: 'Creator Utility', url: '/about/' }
  ];
</script>

<section id="platforms" class="py-16 md:py-24 bg-slate-950/60 border-y border-slate-900">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="text-center max-w-3xl mx-auto mb-12">
      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-4">
        <span>Cross-Platform Media Engine</span>
      </div>
      <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
        Supported Platforms &amp; Converters
      </h2>
      <p class="mt-3 text-base text-slate-400">
        Convert and download media from any of the major video and social platforms with dedicated speed engines.
      </p>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {#each platforms as item}
        <a 
          href={item.url} 
          class="group block relative bg-slate-900/80 border border-slate-800/80 rounded-2xl p-5 hover:border-blue-500/50 hover:bg-slate-900 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          <div class="flex items-start justify-between">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center bg-slate-950 border border-slate-800 shadow-inner group-hover:scale-110 transition-transform">
              <PlatformLogo platform={item.id} className="w-7 h-7 shrink-0" />
            </div>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold border {item.bgColor}">
              {item.tag}
            </span>
          </div>

          <div class="mt-4">
            <h3 class="text-lg font-bold text-white group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
              <span>{item.name}</span>
            </h3>
            <p class="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <CheckCircle2 class="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{item.formats}</span>
            </p>
          </div>
        </a>
      {/each}
    </div>

    <div class="mt-8 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5 max-w-xl mx-auto">
      <ShieldAlert class="w-4 h-4 text-slate-400 shrink-0" />
      <span>* Downloads are strictly intended for personal, copyright-compliant content and public media.</span>
    </div>
  </div>
</section>
