import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

const subpages = [
  'about',
  'contact',
  'privacy-policy',
  'terms',
  'instagram-reels-downloader',
  'tiktok-video-downloader-no-watermark',
  'pinterest-video-downloader',
  'facebook-video-downloader',
  'linkedin-video-downloader',
  'x-video-downloader',
  'snapchat-video-downloader'
]

function devTrailingSlashPlugin() {
  return {
    name: 'dev-trailing-slash-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [pathname, query] = (req.url || '').split('?')
        const matched = subpages.find(route => pathname === `/${route}`)
        if (matched) {
          res.writeHead(301, {
            Location: `/${matched}/${query ? `?${query}` : ''}`
          })
          res.end()
          return
        }
        next()
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [svelte(), tailwindcss(), devTrailingSlashPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about/index.html'),
        contact: resolve(__dirname, 'contact/index.html'),
        privacyPolicy: resolve(__dirname, 'privacy-policy/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
        instagramReelsDownloader: resolve(__dirname, 'instagram-reels-downloader/index.html'),
        tiktokVideoDownloader: resolve(__dirname, 'tiktok-video-downloader-no-watermark/index.html'),
        pinterestVideoDownloader: resolve(__dirname, 'pinterest-video-downloader/index.html'),
        facebookVideoDownloader: resolve(__dirname, 'facebook-video-downloader/index.html'),
        linkedinVideoDownloader: resolve(__dirname, 'linkedin-video-downloader/index.html'),
        xVideoDownloader: resolve(__dirname, 'x-video-downloader/index.html'),
        snapchatVideoDownloader: resolve(__dirname, 'snapchat-video-downloader/index.html')
      }
    }
  }
})
