FROM node:22-alpine
RUN apk add --no-cache git python3 py3-pip
WORKDIR /app
COPY agent.mjs .
COPY templates ./templates
RUN mkdir -p /tmp/worker-data && chown -R node:node /app /tmp/worker-data
ENV WORKER_DATA_DIR=/tmp/worker-data PORT=8080
EXPOSE 8080
USER node
CMD ["node","agent.mjs"]
