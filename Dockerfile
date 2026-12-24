FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev --ignore-scripts
COPY . .
RUN npm run build && mkdir -p /data /tmp/iantech-bot-host-data
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["sh","-c","exec npx next start -H 0.0.0.0 -p ${PORT:-3000}"]
