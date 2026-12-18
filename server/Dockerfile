FROM node:20-alpine

RUN apk add --no-cache python3 py3-pip ffmpeg curl \
  && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
  && chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app
COPY package.json index.js ./

ENV PORT=7860
EXPOSE 7860

CMD ["node", "index.js"]
