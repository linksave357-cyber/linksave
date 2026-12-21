<script>
  import { onMount, tick } from 'svelte';
  import { CONFIG } from '../lib/config.js';

  /** @type {string} */
  export let slot = '';
  /** @type {'auto' | 'fluid' | 'autorelaxed'} */
  export let format = 'auto';
  /** @type {'' | 'in-article'} */
  export let layout = '';
  export let fullWidthResponsive = true;
  /** @type {'horizontal' | 'rectangle'} */
  export let variant = 'horizontal';
  export let minHeight = '';
  export let maxWidthClass = 'max-w-4xl';

  $: resolvedMinHeight =
    minHeight || (variant === 'rectangle' ? 'min-h-[250px]' : 'min-h-[100px]');

  const client = CONFIG?.adsense?.client || 'ca-pub-5248159019467197';

  let enabled = false;
  let isVisible = false;
  let pushed = false;
  /** @type {HTMLElement | null} */
  let containerEl = null;

  async function pushAd() {
    if (pushed || !enabled) return;
    pushed = true;
    await tick();
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script blocked or not yet loaded
    }
  }

  onMount(() => {
    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (isLocalhost || !slot) return;

    enabled = true;
    /** @type {IntersectionObserver | null} */
    let observer = null;
    let destroyed = false;

    tick().then(() => {
      if (destroyed) return;
      if (!containerEl || typeof IntersectionObserver === 'undefined') {
        isVisible = true;
        pushAd();
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            isVisible = true;
            observer?.disconnect();
            pushAd();
          }
        },
        { rootMargin: '250px' }
      );
      observer.observe(containerEl);
    });

    return () => {
      destroyed = true;
      observer?.disconnect();
    };
  });
</script>

{#if enabled}
  <div bind:this={containerEl} class="my-6 px-4 w-full {maxWidthClass} mx-auto">
    <div class="w-full bg-slate-900/50 border border-slate-800/80 rounded-2xl p-3 flex flex-col items-center justify-center">
      <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
        Advertisement
      </span>
      <div class="w-full flex items-center justify-center {resolvedMinHeight}">
        {#if isVisible}
          <ins
            class="adsbygoogle block w-full"
            style={layout === 'in-article' ? 'display:block; text-align:center;' : 'display:block;'}
            data-ad-client={client}
            data-ad-slot={slot}
            data-ad-format={format}
            data-ad-layout={layout || undefined}
            data-full-width-responsive={fullWidthResponsive ? 'true' : undefined}
          ></ins>
        {/if}
      </div>
    </div>
  </div>
{/if}
