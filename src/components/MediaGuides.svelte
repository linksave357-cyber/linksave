<script>
  import { BookOpen, Film, ShieldCheck, Layers } from 'lucide-svelte';

  const guides = [
    {
      tag: 'Video Codecs',
      title: 'Why H.264 MP4 + AAC Plays Everywhere (vs. AV1 & VP9)',
      body: 'Many social platforms deliver clips in AV1 or VP9 to save bandwidth, which often triggers "Missing codec" errors in Windows Media Player, QuickTime, and older mobile editors. Standardizing archives to H.264 (yuv420p) with AAC audio ensures reliable playback across editing timelines, phones, and smart TVs.',
      icon: Film
    },
    {
      tag: 'Creator Specs',
      title: 'Vertical Video Aspect Ratios: 9:16 Reels, TikTok & Idea Pins',
      body: 'Short-form social platforms optimize for 1080×1920 (9:16) vertical frames at 30fps or 60fps. When backing up your published clips for cross-posting or portfolio reels, preserving original resolution avoids double-compression artifacts and blurry text overlays.',
      icon: Layers
    },
    {
      tag: 'Compliance',
      title: 'Responsible Archiving & Fair-Use Guidelines',
      body: 'LinkSaves is built for creators backing up their own published social media, educators saving public-domain or Creative Commons clips for classroom reference, and teams archiving authorized brand assets. Always respect creator rights and platform terms.',
      icon: ShieldCheck
    }
  ];
</script>

<section id="guides" class="py-16 md:py-24 bg-slate-900/30 border-t border-slate-900">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="text-center max-w-3xl mx-auto mb-12">
      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-4">
        <BookOpen class="w-3.5 h-3.5" />
        <span>Creator Knowledge Base</span>
      </div>
      <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
        Social Media Format &amp; Archiving Guides
      </h2>
      <p class="mt-3 text-base text-slate-400">
        Practical technical guides on codecs, aspect ratios, and safe personal media backups.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      {#each guides as guide}
        <article class="bg-slate-900/90 border border-slate-800/90 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                {guide.tag}
              </span>
              <svelte:component this={guide.icon} class="w-5 h-5 text-slate-400" />
            </div>
            <h3 class="text-lg font-bold text-white leading-snug mb-3">
              {guide.title}
            </h3>
            <p class="text-sm text-slate-400 leading-relaxed">
              {guide.body}
            </p>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
