# VPS Portal — Website kinh doanh và quản lý dịch vụ máy chủ ảo VPS

Đồ án tốt nghiệp — Ngô Văn Nam (2221050776), CNPM K67-05B, GVHD: ThS. Ngô Hùng Long.

> **Nguyên mẫu đồ án.** Hệ thống cấp phát **máy ảo thật** trên Proxmox, nhưng chỉ trong
> Pool `DOAN` và chỉ lấy IP từ bảng `ip_pool` do người quản trị tự nạp tay. Không dùng
> chung cơ sở dữ liệu, không đồng bộ với hệ thống đang kinh doanh.

## Kiến trúc

Khách đặt hàng trên giao diện → API sinh hoá đơn → khách trả bằng ví (nạp qua VietQR,
quản trị xác nhận) → API gọi Proxmox cấp phát máy ảo → khách bật/tắt/cài lại và gia hạn.

```
Internet ──HTTPS──► nginx (trên VPS đồ án)
                      ├─► web : Next.js 15  (mặt tiền · khu khách · khu quản trị)
                      └─► api : Express 4 ──► db : MySQL 8 (volume riêng)
                                   │
                                   ├──► Proxmox API (token giới hạn trong Pool "DOAN")
                                   └──► Sinh ảnh mã VietQR (không gọi ngân hàng)
```

Một VPS chạy cả ba thùng Docker. Backend và frontend là **hai thư mục riêng** nhưng dùng
**chung một ảnh Docker** dựng từ `Dockerfile` ở gốc dự án — khác nhau ở lệnh chạy, không
phải ở ảnh. Hai tiến trình chỉ gặp nhau qua HTTP:

```
api/        Backend — Node 22 + Express 4 + MySQL
            src/routes        định tuyến: URL nào → controller nào
            src/controllers   kiểm đầu vào, gọi service, trả JSON
            src/services      nghiệp vụ: tính tiền, cấp phát, gia hạn
            src/models        SQL thuần, mỗi bảng một tệp
            src/proxmox       lớp DUY NHẤT gọi Proxmox, ghi nhật ký trước khi gọi
            src/middlewares   JWT, phân quyền, giới hạn lượt gọi, bắt lỗi
            src/jobs          việc nền: gia hạn, đình chỉ quá hạn, dọn máy lỗi
            db/mysql.js       kết nối MySQL: pool, query(), tx()
            db/migrations     lược đồ cơ sở dữ liệu, đánh số tăng dần
            test/             node --test + supertest
web/        Frontend — Next.js 15 + React 18
            app/              trang (App Router)
            lib/api.js        một chỗ duy nhất gọi API, giữ access token
Dockerfile          một ảnh Docker cho cả dự án (cài api + web, dựng sẵn giao diện)
docker-compose.yml  ba thùng: web · api · db — hai thùng đầu chạy từ cùng một ảnh
.env.example        mẫu biến môi trường; bí mật thật nằm trong .env (không commit)
```

**Luật một chiều, không được phá:** `route → controller → service → model → MySQL`.
Controller không viết SQL. Model không chứa luật nghiệp vụ. Chỉ `services/` được gọi
`proxmox/`. Nhờ vậy mỗi luật nghiệp vụ nằm ở đúng một tệp và kiểm thử được mà không cần
dựng máy chủ.

Giao diện gọi API qua đường `/api/*` của chính nó; `web/next.config.js` đẩy tiếp sang
thùng `api`. Trình duyệt chỉ thấy một tên miền nên không cần mở CORS.

## Nền công nghệ

| Lớp | Chọn |
|---|---|
| Giao diện | Next.js 15 + React 18 |
| API | Node 22 + Express 4 |
| Cơ sở dữ liệu | MySQL 8 (InnoDB, utf8mb4) |
| Xác thực | JWT (access 15 phút) + refresh token thu hồi được, mật khẩu băm bcrypt |
| Kiểm thử | `node --test` + supertest |
| Đóng gói | Docker Compose (3 thùng) |
| Triển khai | GitHub Actions → VPS, nginx + Let's Encrypt |

## Trạng thái

| Hạng mục | Trạng thái |
|---|---|
| Khung backend, `/healthz`, kiểm thử | Xong |
| Khung frontend, đẩy `/api/*` sang backend | Xong |
| Cấu trúc thư mục phân tầng | Xong (thư mục rỗng giữ bằng `.gitkeep`) |
| Lớp truy cập CSDL: pool, giao dịch | Xong |
| Lược đồ cơ sở dữ liệu (18 bảng) + migration | Chưa làm |
| Đăng ký, đăng nhập, đổi mật khẩu, thu hồi phiên | Chưa làm |
| Danh mục gói/vùng/hệ điều hành, bảng giá | Chưa làm |
| Đặt hàng, hoá đơn, ví, nạp tiền VietQR | Chưa làm |
| Lớp Proxmox và cấp phát máy ảo thật | Chưa làm |
| Giao diện mặt tiền, khu khách, khu quản trị | Chưa làm (chờ giao diện mẫu) |
| GitHub Actions, HTTPS | Chưa làm |

## Chạy thử

Cần Docker và Docker Compose. Lần đầu:

```bash
cp .env.example .env     # sửa DB_PASSWORD, DB_ROOT_PASSWORD, JWT_SECRET
docker compose up -d --build
```

Kiểm nhanh:

```bash
curl -s localhost:4000/healthz        # {"ok":true}        — backend
curl -s localhost:3000/api/healthz    # {"ok":true}        — xuyên từ frontend sang backend
curl -s -o /dev/null -w '%{http_code}\n' localhost:3000    # 200 — trang chủ
```

Giao diện: <http://localhost:3000> · API: <http://localhost:4000>

Cả ba cổng chỉ mở trên `127.0.0.1`, không phơi ra Internet; nginx đứng trước mới là cổng
vào công khai. MySQL mở `127.0.0.1:3306` để migration và kiểm thử chạy ngay trên máy nối
được; từ Internet vẫn không ai gọi tới.

Xem nhật ký và dừng:

```bash
docker compose logs -f api
docker compose down          # thêm -v nếu muốn xoá luôn dữ liệu MySQL
```

## Kiểm thử

```bash
cd api && npm install && npm test
```

Chạy ngay trên máy, **không** chạy trong thùng: ảnh `api` cố tình không mang thư mục
`test/` và không cài `devDependencies` (supertest) để ảnh chạy thật gọn nhất. GitHub
Actions cũng chạy đúng hai lệnh này.

`npm test` tự nạp biến môi trường bằng `node --env-file-if-exists`, lần lượt `.env` rồi
`.env.test`, nên không cần `export` gì trước. `.env.test` **có** commit (không chứa bí
mật) và chỉ ghi đè hai thứ: `DB_HOST=127.0.0.1` (ngoài mạng Docker không phân giải được
tên `db`) và `DB_NAME=vps_portal_test` — kiểm thử dùng **cơ sở dữ liệu riêng**, không bao
giờ đụng vào dữ liệu đang chạy. Tạo nó một lần:

```bash
docker compose exec db mysql -uroot -p -e \
  "CREATE DATABASE IF NOT EXISTS vps_portal_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   GRANT ALL PRIVILEGES ON vps_portal_test.* TO 'vps'@'%'; FLUSH PRIVILEGES;"
```

Ba tầng: **service** (luật tính tiền, trừ ví, gia hạn — không cần máy chủ),
**API** (phân quyền, chặn đơn trùng, chặn nạp trùng — cần MySQL thật trong Docker),
**lớp Proxmox** (gọi đúng endpoint, hỏng ở nấc nào dọn đúng nấc đó — dùng Proxmox giả).
Không một kiểm thử nào được gọi Proxmox thật.

## Biến môi trường

Tất cả nằm trong `.env` (đã `.gitignore`). Mẫu ở `.env.example`.

| Biến | Nhiệm vụ |
|---|---|
| `PORT` | Cổng backend trong thùng (mặc định 4000) |
| `DB_HOST` `DB_PORT` `DB_NAME` `DB_USER` `DB_PASSWORD` | Kết nối MySQL |
| `DB_ROOT_PASSWORD` | Mật khẩu root của thùng MySQL |
| `JWT_SECRET` | Khoá ký token — đổi bằng chuỗi ngẫu nhiên đủ dài |
| `JWT_ACCESS_TTL` `JWT_REFRESH_TTL_DAYS` | Hạn access token và refresh token |
| `BILLING_*` | Số ngày: hạn hoá đơn, báo gia hạn, đình chỉ quá hạn, cảnh báo xoá |
| `API_URL` | Địa chỉ backend mà frontend gọi tới (đặt trong `docker-compose.yml`) |

Token Proxmox sẽ thêm vào `.env` khi dựng lớp cấp phát.

## Quy ước làm việc

- Nhánh: `main` (chạy được) ← `feature/*`. Việc lớn thì gộp bằng Pull Request.
- Commit theo Conventional Commits, thông điệp gọn, nói đúng phạm vi và tên chức năng:
  `feat(wallet): walletService.deduct`, `fix(api): chan dat don trung`, `docs: README`.
- Không commit bí mật: mật khẩu, khoá JWT, token Proxmox chỉ nằm trong `.env`;
  khi triển khai thì dùng GitHub Secrets.
- Không commit `node_modules/`, `.next/`, tệp nhật ký.
- Mọi lệnh gọi Proxmox phải đi qua `api/src/proxmox/` và phải ghi nhật ký trước khi gọi.
