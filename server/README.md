# LinkSaves Media API (Lightweight `yt-dlp` + `ffmpeg` Server)

Zero-dependency Node.js server with 2 endpoints:
- `GET /api/info?url=...` — fetches title, thumbnail, duration
- `GET /api/download?url=...&type=mp3|mp4&quality=320|1080|720` — converts & streams file

## Run Locally
Requires `node` (18+), `yt-dlp`, and `ffmpeg` in `PATH`:
```bash
node server/index.js
```

## Deploy for $0
1. **Hugging Face Spaces (Docker, no credit card):** Create a Docker Space using `server/Dockerfile` and `server/index.js` + `server/package.json`.
2. **Oracle Cloud Always Free VM:**
   ```bash
   docker build -t linksave-api ./server
   docker run -d -p 7860:7860 -e ALLOWED_ORIGINS=https://linksaves.com --restart unless-stopped linksave-api
   ```
3. Set `VITE_API_URL=https://your-api-domain` in your frontend build environment (or `src/lib/config.js`).
