FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev --ignore-scripts
COPY . .
RUN npm run build
ENV DATA_DIR=/data PORT=3000
VOLUME /data
EXPOSE 3000
CMD ["npm","start"]
