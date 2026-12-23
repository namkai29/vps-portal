# MOT anh Docker cho ca du an: backend (api) va frontend (web) dung chung mot anh.
# Thung "api" chay Express, thung "web" chay Next.js -- khac nhau o lenh chay, khong phai o anh.
FROM node:22-slim
WORKDIR /app

# Cai thu vien truoc ma nguon, de Docker nho lai buoc nay khi chi sua code
COPY api/package*.json api/
RUN cd api && npm ci --omit=dev
COPY web/package*.json web/
RUN cd web && npm ci

COPY api api
COPY web web

# Dung san giao dien Next.js ngay luc dong goi
RUN cd web && npm run build

# Mac dinh la backend; thung "web" ghi de bang "command" trong docker-compose.yml
WORKDIR /app/api
CMD ["node", "src/server.js"]
