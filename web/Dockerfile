FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY next.config.js jsconfig.json ./
COPY app ./app
COPY lib ./lib
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
