FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends poppler-utils ca-certificates curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
RUN mkdir -p assets data/uploads && curl -fL https://tessdata.projectnaptha.com/4.0.0/eng.traineddata.gz -o assets/eng.traineddata.gz && chown -R node:node /app
COPY --chown=node:node . .
USER node
EXPOSE 3000
CMD ["node","src/index.js"]
