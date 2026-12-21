<script>
  import Navbar from './components/Navbar.svelte';
  import Hero from './components/Hero.svelte';
  import HowItWorks from './components/HowItWorks.svelte';
  import Features from './components/Features.svelte';
  import SupportedPlatforms from './components/SupportedPlatforms.svelte';
  import MediaGuides from './components/MediaGuides.svelte';
  import FAQ from './components/FAQ.svelte';
  import Footer from './components/Footer.svelte';
  import AdSenseSlot from './components/AdSenseSlot.svelte';
  import CookieConsent from './components/CookieConsent.svelte';
  import LegalModal from './components/LegalModal.svelte';
  import { CONFIG } from './lib/config.js';

  /** @type {'privacy' | 'terms' | 'about' | 'contact' | null} */
  let activeModal = null;

  /**
   * @param {'privacy' | 'terms' | 'about' | 'contact'} modalType
   */
  function openModal(modalType) {
    activeModal = modalType;
  }

  function closeModal() {
    activeModal = null;
  }
</script>

<div class="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-600 selection:text-white relative">
  <!-- Top Navigation -->
  <Navbar />

  <!-- Main Hero & Downloader Engine Focus -->
  <main>
    <Hero />

    <!-- AdSense: Below Hero / Downloader -->
    <AdSenseSlot slot={CONFIG.adsense.slots.belowDownloader} />

    <!-- 3-Step Process -->
    <HowItWorks />

    <!-- Value Propositions & Features -->
    <Features />

    <!-- AdSense: Mid-page between Features & SupportedPlatforms -->
    <AdSenseSlot slot={CONFIG.adsense.slots.midPage} variant="rectangle" />

    <!-- Dedicated Platform Converters Grid -->
    <SupportedPlatforms />

    <!-- Creator Editorial Guides -->
    <MediaGuides />

    <!-- Frequently Asked Questions -->
    <FAQ />

    <!-- AdSense: Above Footer -->
    <AdSenseSlot slot={CONFIG.adsense.slots.aboveFooter} />
  </main>

  <!-- Footer with Legal & Internal Tool Links -->
  <Footer />

  <CookieConsent />

  <!-- Legal & Policy Modal (Fallback) -->
  {#if activeModal}
    <LegalModal {activeModal} onClose={closeModal} />
  {/if}
</div>