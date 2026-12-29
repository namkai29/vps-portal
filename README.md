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
            db/mysql.js       kết nối MySQL: pool, query(), chay(), tx()
            db/migrate.js     chạy các tệp .sql chưa chạy, ghi schema_migrations
            db/migrations     lược đồ cơ sở dữ liệu, đánh số tăng dần
            db/seed-dev.js    dữ liệu thử: danh mục bán hàng và tài khoản đăng nhập
web/        Frontend — Next.js 15 + React 18
            app/              trang (App Router)
            lib/api.js        một chỗ duy nhất gọi API, giữ access token
Dockerfile          một ảnh Docker cho cả dự án (cài api + web, dựng sẵn giao diện)
docker-compose.yml  ba thùng: web · api · db — hai thùng đầu chạy từ cùng một ảnh
.env.example        mẫu biến môi trường; bí mật thật nằm trong .env (không commit)
```

**Luật một chiều, không được phá:** `route → controller → service → model → MySQL`.
Controller không viết SQL. Model không chứa luật nghiệp vụ. Chỉ `services/` được gọi
`proxmox/`. Nhờ vậy mỗi luật nghiệp vụ nằm ở đúng một tệp: sửa chỗ nào biết chắc
chỉ chỗ đó đổi.

Giao diện gọi API qua đường `/api/*` của chính nó; `web/next.config.js` đẩy tiếp sang
thùng `api`. Trình duyệt chỉ thấy một tên miền nên không cần mở CORS.

## Nền công nghệ

| Lớp | Chọn |
|---|---|
| Giao diện | Next.js 15 + React 18 |
| API | Node 22 + Express 4 |
| Cơ sở dữ liệu | MySQL 8 (InnoDB, utf8mb4) |
| Xác thực | JWT (access 15 phút) + refresh token thu hồi được, mật khẩu băm bcrypt |
| Đóng gói | Docker Compose (3 thùng) |
| Triển khai | GitHub Actions → VPS, nginx + Let's Encrypt |

## Trạng thái

| Hạng mục | Trạng thái |
|---|---|
| Khung backend, `/healthz` | Xong |
| Khung frontend, đẩy `/api/*` sang backend | Xong |
| Cấu trúc thư mục phân tầng | Xong (thư mục rỗng giữ bằng `.gitkeep`) |
| Lớp truy cập CSDL: pool, giao dịch | Xong |
| Lược đồ cơ sở dữ liệu (18 bảng) + migration | Xong |
| Đăng ký, đăng nhập (JWT + bcrypt) | Xong |
| Làm mới token, đăng xuất thu hồi phiên, đổi mật khẩu | Xong |
| Giới hạn lượt gọi đường đăng nhập | Xong |
| Danh mục gói/vùng/hệ điều hành, bảng giá | Có dữ liệu thử (`npm run seed`); API và màn quản trị chưa làm |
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

Tạo bảng (lần đầu, và mỗi khi thêm tệp trong `api/db/migrations`):

```bash
docker compose exec api npm run migrate
```

Lệnh chạy **trong thùng** vì CSDL nằm sau tên `db` của mạng Docker, ngoài thùng không phân
giải được tên đó. Thêm tệp `.sql` mới thì **dựng lại ảnh** trước đã
(`docker compose build api`) — ảnh không gắn thư mục mã từ máy vào.

Chạy lại bao nhiêu lần cũng được: `migrate.js` ghi tên tệp đã chạy vào bảng
`schema_migrations` và bỏ qua những tệp có trong đó.

Nạp dữ liệu thử (chỉ dùng khi phát triển):

```bash
docker compose exec api npm run seed
```

Nạp 2 vùng (`kiev`, `nl01`), 4 gói VPS, 8 ảnh hệ điều hành và hai tài khoản đăng nhập:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Quản trị | `admin@vpsportal.local` | `MatKhauThu@123` |
| Khách hàng | `khach@vpsportal.local` | `MatKhauThu@123` |

Tài khoản khách có sẵn ví 500.000 đ (một bút toán `adjust`) để thử luồng mua và gia hạn.

Chạy lại cũng không hỏng: danh mục khớp theo mã nên chỉ **cập nhật** lại thông số ghi trong
`seed-dev.js` — sửa giá trong tệp rồi chạy lại là bảng giá đổi theo. Tài khoản đã có thì
**giữ nguyên**, seed không ghi đè mật khẩu đang dùng và không cộng thêm tiền vào ví.

## Đường API

| Đường | Vào | Ra |
|---|---|---|
| `POST /api/auth/register` | `email`, `password` (≥ 8 ký tự), `fullName`, `phone` (tuỳ chọn) | `201 {userId}` — tạo kèm ví 0 đ |
| `POST /api/auth/login` | `email`, `password` | `200 {accessToken, refreshToken, user}` |
| `POST /api/auth/refresh` | `refreshToken` | `200 {accessToken, refreshToken, user}` — cấp cặp token mới, **thu hồi token cũ** |
| `POST /api/auth/logout` | `refreshToken` | `200 {revoked}` — chỉ thu hồi đúng phiên đang gửi lên |
| `POST /api/auth/change-password` 🔒 | `oldPassword`, `newPassword` | `200 {revoked}` — số phiên bị đẩy ra |
| `GET /api/auth/me` 🔒 | — | `200 {user}` |
| `GET /healthz` · `GET /api/healthz` | — | `{"ok":true}` |

Lỗi trả về `{ "error": "câu tiếng Việt" }` kèm mã HTTP: `400` dữ liệu sai · `401` sai email
hoặc mật khẩu · `403` tài khoản bị khoá · `409` email đã dùng · `429` gọi quá nhiều lượt.

**Giới hạn lượt gọi** đếm theo IP, cửa sổ trượt: `POST /login` **10 lượt/phút**,
`POST /register` **5 lượt/giờ**. Bị chặn thì trả `429` kèm header `Retry-After` (số giây còn
phải đợi) nên giao diện hiện được đúng câu "đợi N giây". Hai đường đếm riêng, không ăn quota
của nhau; các đường khác không bị chặn. Số đếm nằm trong bộ nhớ tiến trình `api` — khởi động
lại thùng là về 0, và nếu sau này chạy nhiều bản sao `api` thì phải chuyển sang Redis.

`app.js` đặt `trust proxy` **0**: chưa có nginx đứng trước nên `api` không được tin header
`X-Forwarded-For` — tin thì kẻ dò mật khẩu chỉ cần gửi kèm một IP giả mỗi 10 lượt là qua mặt
hoàn toàn. Hệ quả hiện nay: mọi khách đều đi qua thùng `web` (Next.js rewrites) nên `api`
chỉ thấy **một** IP là IP của thùng `web` → cả trang **dùng chung** một số đếm 10 lượt/phút.
Khi dựng nginx (nó GHI ĐÈ `X-Forwarded-For` bằng IP thật của khách) thì đổi `trust proxy`
về 1, lúc đó mới đếm riêng từng khách mà không giả được.

🔒 = phải gửi kèm `Authorization: Bearer <accessToken>`; thiếu hoặc sai thì `401`.

Access token sống 15 phút, ký HS256, ruột chỉ có `sub` và `role`. Refresh token sống 7 ngày
và **chỉ có bản băm SHA-256 nằm trong CSDL** — đọc được cơ sở dữ liệu cũng không dựng lại
được phiên của khách.

**Xoay refresh token:** mỗi lần làm mới, token cũ bị thu hồi ngay trong cùng giao dịch với
token mới. Dùng lại token cũ lần thứ hai bị từ chối `401`, nên token bị đánh cắp chỉ sống
tới lần làm mới kế tiếp của chủ thật. Hai yêu cầu cùng đổi một token thì chỉ một bên được
cấp phiên mới.

**Đổi mật khẩu** bắt buộc nhập đúng mật khẩu cũ, mật khẩu mới phải khác mật khẩu cũ, và đổi
xong thì **mọi phiên** của tài khoản bị thu hồi — kể cả máy vừa đổi, nên phải đăng nhập lại.
Access token đã phát vẫn dùng được tới khi hết 15 phút.

Giao diện: <http://localhost:3000> · API: <http://localhost:4000>

Cả ba cổng chỉ mở trên `127.0.0.1`, không phơi ra Internet; nginx đứng trước mới là cổng
vào công khai. MySQL mở `127.0.0.1:3306` để nối vào xem dữ liệu ngay trên máy; từ Internet
vẫn không ai gọi tới.

Xem nhật ký và dừng:

```bash
docker compose logs -f api
docker compose down          # thêm -v nếu muốn xoá luôn dữ liệu MySQL
```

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
