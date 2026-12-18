<script>
  import Navbar from './components/Navbar.svelte';
  import Hero from './components/Hero.svelte';
  import EdgeExtensionSection from './components/EdgeExtensionSection.svelte';
  import HowItWorks from './components/HowItWorks.svelte';
  import Features from './components/Features.svelte';
  import SupportedPlatforms from './components/SupportedPlatforms.svelte';
  import FAQ from './components/FAQ.svelte';
  import Footer from './components/Footer.svelte';
  import LegalModal from './components/LegalModal.svelte';
  import VpnAffiliateBanner from './components/VpnAffiliateBanner.svelte';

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

    <!-- Official Microsoft Edge Extension Showcase -->
    <EdgeExtensionSection />

    <!-- 3-Step Process -->
    <HowItWorks />

    <!-- Value Propositions & Features -->
    <Features />

    <!-- Dedicated Platform Converters Grid (Internal Crawl & User Discovery) -->
    <SupportedPlatforms />

    <!-- High-Yield VPN Affiliate Guide & Speed Optimization -->
    <VpnAffiliateBanner />

    <!-- Frequently Asked Questions -->
    <FAQ />
  </main>

  <!-- Footer with Legal & Internal Tool Links -->
  <Footer />

  <!-- Legal & Policy Modal (Fallback) -->
  {#if activeModal}
    <LegalModal {activeModal} onClose={closeModal} />
  {/if}
</div>