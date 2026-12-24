FROM node:24-alpine
RUN apk add --no-cache git python3 py3-pip ffmpeg build-base
WORKDIR /app
COPY package*.json ./
RUN npm install --ignore-scripts --no-audit --no-fund
COPY . .
RUN npm run build && mkdir -p /data/worker
ENV DATA_DIR=/data WORKER_DATA_DIR=/data/worker
EXPOSE 3000
CMD ["sh","-c","mkdir -p /data/worker; PORT=8081 node worker/agent.mjs & exec npm start"]
