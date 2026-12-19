<script>
  import { Zap, ShieldCheck, Sparkles, Music, Smartphone, Infinity, Lock } from 'lucide-svelte';

  const features = [
    {
      title: 'Universal H.264 MP4 Output',
      description: 'Automatically standardizes streams into universal H.264 MP4 + AAC so clips play natively on Windows, macOS, iOS, and Android.',
      icon: Sparkles,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10'
    },
    {
      title: 'High-Bitrate MP3 Extraction',
      description: 'Convert supported public clips into clean 128kbps–320kbps MP3 audio files for personal listening or podcast backups.',
      icon: Music,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10'
    },
    {
      title: 'Clean Social Clip Archiving',
      description: 'Save your public TikTok, Instagram Reels, Facebook, Pinterest, and LinkedIn posts cleanly in original aspect ratios.',
      icon: Zap,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10'
    },
    {
      title: 'Mobile-First Web Utility',
      description: 'Works directly in Safari on iPhone and Chrome on Android—no desktop software or third-party app installation required.',
      icon: Smartphone,
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/10'
    },
    {
      title: 'No Account Required',
      description: 'Start archiving immediately with zero sign-ups, zero login credentials, and zero conversion history stored.',
      icon: Infinity,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10'
    },
    {
      title: 'Creator Backup & Fair Use',
      description: 'Built for content creators and teams archiving their own published reels, presentations, and authorized public media.',
      icon: Lock,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10'
    }
  ];
</script>

<section id="features" class="py-16 md:py-24 bg-slate-950/70 border-t border-slate-900">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="text-center max-w-3xl mx-auto mb-16">
      <span class="text-xs font-extrabold uppercase tracking-widest text-blue-400">Why Choose LinkSaves</span>
      <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
        Designed for Speed & Simplicity
      </h2>
      <p class="mt-3 text-base text-slate-400">
        Everything you need to convert & save media videos effortlessly.
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each features as feature}
        <div class="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-6 hover:border-slate-700 hover:bg-slate-900 transition-all duration-300 shadow-md">
          <div class="w-12 h-12 rounded-xl {feature.bg} flex items-center justify-center mb-5">
            <svelte:component this={feature.icon} class="w-6 h-6 {feature.color}" />
          </div>
          <h3 class="text-lg font-bold text-white tracking-tight">
            {feature.title}
          </h3>
          <p class="mt-2 text-sm text-slate-400 leading-relaxed">
            {feature.description}
          </p>
        </div>
      {/each}
    </div>
  </div>
</section>
