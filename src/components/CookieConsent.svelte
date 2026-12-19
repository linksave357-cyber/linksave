<script>
  import { onMount } from 'svelte';

  let showBanner = false;

  onMount(() => {
    try {
      if (!localStorage.getItem('linksave_cookie_consent')) {
        showBanner = true;
      }
    } catch {
      showBanner = false;
    }
  });

  function acceptCookies() {
    try {
      localStorage.setItem('linksave_cookie_consent', 'accepted');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    showBanner = false;
  }
</script>

{#if showBanner}
  <div
    role="dialog"
    aria-label="Cookie Notice"
    class="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl p-4 shadow-2xl text-left"
  >
    <p class="text-xs text-slate-300 leading-relaxed">
      LinkSaves uses essential cookies and privacy-friendly analytics (and Google AdSense cookies where enabled) to improve site performance. See our
      <a href="/privacy-policy/" class="text-blue-400 underline hover:text-blue-300">Privacy Policy</a>.
    </p>
    <div class="mt-3 flex items-center justify-end gap-2">
      <a
        href="/privacy-policy/"
        class="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white border border-slate-700 transition"
      >
        Learn More
      </a>
      <button
        type="button"
        on:click={acceptCookies}
        class="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition cursor-pointer"
      >
        Accept
      </button>
    </div>
  </div>
{/if}
