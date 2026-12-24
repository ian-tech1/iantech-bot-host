FROM node:24-alpine
RUN apk add --no-cache git python3 py3-pip ffmpeg build-base
WORKDIR /app
COPY package*.json ./
RUN npm install --ignore-scripts --no-audit --no-fund
COPY . .
RUN npm run build && mkdir -p /data/worker /tmp/iantech-bot-host-data
ENV DATA_DIR=/data WORKER_DATA_DIR=/data/worker
EXPOSE 3000
CMD ["sh","-c","mkdir -p /data/worker; PANEL_URL=http://127.0.0.1:${PORT:-8080} PORT=8081 node worker/agent.mjs & exec npx next start -H 0.0.0.0 -p ${PORT:-3000}"]
