FROM node:20-alpine
WORKDIR /app/api
COPY package*.json ./
RUN npm ci
COPY . .
# index.js writes uploads to ../client/public/upload
RUN mkdir -p /app/client/public/upload
EXPOSE 8800
CMD ["npm", "run", "dev"]
