# Production image: API + prebuilt React client (client/build is committed).
FROM node:20-alpine
WORKDIR /app

COPY api/package*.json api/
RUN npm --prefix api ci --omit=dev

COPY api api
COPY client/build client/build
# index.js stores uploads in ../client/public/upload (relative to api/)
RUN mkdir -p client/public/upload

ENV NODE_ENV=production PORT=8800
WORKDIR /app/api
EXPOSE 8800
CMD ["node", "index.js"]
