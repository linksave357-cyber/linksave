import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import Downloader from './components/Downloader.svelte'
import { CONFIG } from './lib/config.js'

// Automatically inject Monetag verification tag & MultiTag script if configured
if (typeof document !== 'undefined' && CONFIG?.monetag?.enabled) {
  if (CONFIG.monetag.verificationCode && !document.querySelector('meta[name="monetag"]')) {
    const meta = document.createElement('meta')
    meta.name = 'monetag'
    meta.content = CONFIG.monetag.verificationCode
    document.head.appendChild(meta)
  }

  if (CONFIG.monetag.scriptUrl && !document.querySelector(`script[src="${CONFIG.monetag.scriptUrl}"]`)) {
    const script = document.createElement('script')
    script.src = CONFIG.monetag.scriptUrl
    if (CONFIG.monetag.zoneId) {
      script.setAttribute('data-zone', CONFIG.monetag.zoneId)
    }
    script.async = true
    script.setAttribute('data-cfasync', 'false')
    document.head.appendChild(script)
  }
}

const cleanPath = window.location.pathname.replace(/^\/linksave\/?/, '/').replace(/\/index\.html$/, '/')
const isSubpage = cleanPath !== '/' && cleanPath !== ''

let app = null

if (!isSubpage) {
  const target = document.getElementById('app') || document.body
  if (target) {
    target.innerHTML = ''
  }
  app = mount(App, { target })
} else {
  const mountDownloader = () => {
    const existing = document.getElementById('downloader')
    if (!existing || !existing.parentNode) return
    const host = document.createElement('div')
    existing.parentNode.replaceChild(host, existing)
    app = mount(Downloader, {
      target: host,
      props: {
        defaultFormat: cleanPath.includes('mp3') ? 'mp3' : 'mp4'
      }
    })
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountDownloader)
  } else {
    mountDownloader()
  }
}

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

export default app
