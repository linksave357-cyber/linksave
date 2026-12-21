// Configuration settings for LinkSaves & ReClip Backend Integration

export const CONFIG = {
  // Native Media Converter API (set VITE_API_URL for production, e.g. https://api.linksaves.com)
  apiUrl: (import.meta.env.VITE_API_URL || 'http://localhost:7860').replace(/\/+$/, ''),
  // Cloudflare Turnstile Site Key (gates /api/info & /api/download only, never page loads)
  turnstileSiteKey: (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim(),

  // Google AdSense (manual placements; set VITE_ADSENSE_SLOT_* or paste slot IDs)
  adsense: {
    client: 'ca-pub-5248159019467197',
    slots: {
      belowDownloader: (import.meta.env.VITE_ADSENSE_SLOT_HERO || '').trim(),
      midPage: (import.meta.env.VITE_ADSENSE_SLOT_MID || '').trim(),
      aboveFooter: (import.meta.env.VITE_ADSENSE_SLOT_FOOTER || '').trim()
    }
  },

  // Adsterra Smartlink (smart-link-3466727)
  smartlinkUrl: 'https://garretebonylosing.com/jhky4egutd?key=d9ca9399efd5ec18febfadefd48f7ed5',

  // Monetag MultiTag — OFF: MultiTag OnClick hijacks every page click/redirect.
  // Re-enable only with a zone that has OnClick/Popunder disabled in Monetag.
  monetag: {
    enabled: false,
    verificationCode: '', // site already verified on Monetag
    scriptUrl: 'https://quge5.com/88/tag.min.js',
    zoneId: '292461'
  },

  // High-Yield Affiliate Partnerships (disabled for clean AdSense review)
  affiliate: {
    vpn: {
      enabled: false,
      provider: 'NordVPN',
      badge: 'Recommended for HD Media & Privacy',
      title: 'Fast & Anonymous Video Downloads',
      subtitle: 'Bypass video geo-restrictions on Instagram & TikTok while preventing ISP download throttling.',
      discount: '72% OFF + 3 Mo Free',
      url: 'https://go.nordvpn.net/aff_c?offer_id=15&aff_id=105436'
    }
  },

  // Adsterra Display & Skyscraper Banners
  adsterra: {
    bannerKey: 'aac61e386ccb0a0d5fc7c47dfae348c5',
    skyscraperLeftKey: 'aac61e386ccb0a0d5fc7c47dfae348c5',
    skyscraperRightKey: 'aac61e386ccb0a0d5fc7c47dfae348c5',
    bottomBanners: [
      { key: '51c98c7aa5238d0b1a5c89df57d76b38', width: 468, height: 60, name: 'Standard Banner' },
      { key: 'f7e6c176369f08d9c6d9583ab92cd815', width: 300, height: 250, name: 'Medium Rectangle' },
      { key: 'f4f050a94fd8eb52f74dd6f2b2e6a7de', width: 160, height: 600, name: 'Wide Skyscraper' },
      { key: 'abd72035fe8df44719891373f6af85f8', width: 160, height: 300, name: 'Half Skyscraper' },
      { key: 'd1dfc5353b46af042f806c8c2c1108dc', width: 320, height: 50, name: 'Mobile Leaderboard' }
    ]
  },

  // Adsterra Referral Program (5% Lifetime Revenue)
  referral: {
    enabled: true,
    inviteUrl: 'https://beta.publishers.adsterra.com/referral/jd2AQmNfHi',
    banners: {
      leaderboard: {
        src: 'https://landings-cdn.adsterratech.com/referralBanners/gif/720x90_adsterra_reff.gif',
        width: 720,
        height: 90
      },
      rectangle: {
        src: 'https://landings-cdn.adsterratech.com/referralBanners/gif/300x250_adsterra_reff.gif',
        width: 300,
        height: 250
      },
      skyscraper: {
        src: 'https://landings-cdn.adsterratech.com/referralBanners/gif/160x600_adsterra_reff.gif',
        width: 160,
        height: 600
      }
    }
  },

  appName: 'LinkSaves',
  version: '1.0.0-MVP'
};

