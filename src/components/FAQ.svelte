<script>
  import { ChevronDown, HelpCircle } from 'lucide-svelte';

  /** @type {number | null} */
  let openIndex = 0;

  const faqs = [
    {
      q: 'Which social platforms does LinkSaves support?',
      a: 'LinkSaves supports public video and audio archiving for Instagram Reels & Posts, TikTok (without watermark), Facebook public videos, Pinterest video pins, and LinkedIn feed videos.'
    },
    {
      q: 'Why does LinkSaves convert videos to H.264 MP4?',
      a: 'Some social platforms encode clips in AV1 or VP9, which can show "Missing codec" on Windows Media Player or older iPhones. LinkSaves automatically standardizes output to universal H.264 + AAC MP4 so files play everywhere.'
    },
    {
      q: 'Can I extract MP3 audio from my own social clips?',
      a: 'Yes! Select MP3 Audio and choose your preferred bitrate (up to 320kbps) to archive the audio track for personal listening, podcasts, or creator backups.'
    },
    {
      q: 'Does LinkSaves work on iPhone and Android browsers?',
      a: 'Yes. LinkSaves runs in Safari on iOS and Chrome on Android with no software or app installation required.'
    },
    {
      q: 'Do I need an account or login to use LinkSaves?',
      a: 'No registration or social media login is required. LinkSaves only processes public URLs and does not store your conversion history.'
    },
    {
      q: 'What content is permitted under LinkSaves Terms of Service?',
      a: 'LinkSaves is intended strictly for backing up your own content, public domain clips, Creative Commons media, and content you have explicit permission to archive.'
    }
  ];

  /**
   * @param {number} index
   */
  function toggleFaq(index) {
    openIndex = openIndex === index ? null : index;
  }
</script>

<section id="faq" class="py-16 md:py-24">
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="text-center mb-12">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400 mb-3">
        <HelpCircle class="w-3.5 h-3.5" />
        <span>Got Questions?</span>
      </div>
      <h2 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
        Frequently Asked Questions
      </h2>
      <p class="mt-2 text-sm text-slate-400">
        Everything you need to know about using LinkSaves online video downloader.
      </p>
    </div>

    <div class="space-y-4">
      {#each faqs as faq, index}
        <div class="bg-slate-900/90 border border-slate-800/90 rounded-2xl overflow-hidden transition-all duration-200">
          <button
            on:click={() => toggleFaq(index)}
            class="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 text-white font-bold text-base sm:text-lg hover:text-blue-400 focus:outline-none"
          >
            <span>{faq.q}</span>
            <div class="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
              <ChevronDown class="w-4 h-4 text-slate-400 transition-transform duration-300 {openIndex === index ? 'rotate-180 text-blue-400' : ''}" />
            </div>
          </button>

          {#if openIndex === index}
            <div class="px-5 pb-6 sm:px-6 text-sm text-slate-400 leading-relaxed border-t border-slate-800/60 pt-4">
              {faq.a}
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </div>
</section>
