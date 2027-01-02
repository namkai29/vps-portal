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
            app/dang-nhap/    trang dang nhap, noi thang API that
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

`/dang-nhap` là trang **thật** đầu tiên: gọi `POST /api/auth/login`, lưu cặp token vào
`localStorage` (khoá `vps_portal_phien`), rồi gọi ngay `GET /api/auth/me` để chứng minh
token vừa nhận dùng được. Câu lỗi hiện trên màn hình lấy thẳng từ máy chủ, kể cả câu
"Doi N giay" khi bị chặn quá nhiều lượt. Hình thức trang còn là **khung tạm** (style nội
tuyến) — mặt tiền thật dựng ở giai đoạn 2 theo template; phần logic thì giữ nguyên.

Hạn chế đã biết: token nằm trong `localStorage` nên dính XSS là mất token. Cách chắc hơn
là cookie `httpOnly`; giai đoạn 1 chọn `localStorage` cho gọn, ghi lại đây để không quên.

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
| Trang `/dang-nhap` nối API thật (khung tạm) | Xong |
| Danh mục: nhóm sản phẩm, gói, vùng, hệ điều hành | Xong — API công khai + quản trị, màn `/admin/danh-muc` (xem mục *Nhóm sản phẩm và cấu hình gói*) |
| Đặt hàng, hoá đơn, ví, nạp tiền VietQR | Chưa làm |
| Lớp Proxmox và cấp phát máy ảo thật | Chưa làm |
| Khu khách hàng `/tai-khoan` | Khung xong — thanh bên, đầu trang, bảng điều khiển (xem mục *Khu khách hàng*) |
| GitHub Actions, HTTPS | Chưa làm |

**Giai đoạn 1 (nền tảng + xác thực) khoá sổ ngày 29/12/2026** — số đo ở mục *Nghiệm thu
giai đoạn 1* cuối tài liệu, các giai đoạn còn lại ở mục ngay dưới đây.

## Lộ trình giai đoạn

Sáu giai đoạn thi công, bám lộ trình 8 tuần trong hồ sơ thiết kế. Mỗi giai đoạn chỉ coi là
xong khi **mốc kiểm được** chạy thật trên VPS đồ án.

| GĐ | Tuần | Nội dung | Mốc kiểm được | Trạng thái |
|---|---|---|---|---|
| **1** | 1 | Nền tảng + xác thực: ba thùng Docker, 20 bảng + migration, JWT có thu hồi phiên, giới hạn lượt gọi, trang `/dang-nhap` nối API thật | `docker compose up` lên được, đăng nhập thật trên trình duyệt | **Xong 29/12/2026** — 75/75 phép đạt |
| 2 | 2 | Mặt tiền và danh mục gói/vùng/hệ điều hành, màn quản trị danh mục, giao diện chuẩn theo template | Bảng giá hiện ra từ dữ liệu thật trong CSDL | Kế tiếp — chờ giao diện mẫu |
| 3 | 3 | Đặt hàng sinh hoá đơn, chặn đơn trùng, ví và nạp tiền VietQR (quản trị xác nhận) | Trả xong một hoá đơn bằng tiền trong ví | Chưa làm |
| 4 | 4-5 | Lớp `proxmox/` và cấp phát máy ảo thật: khoá `ip_pool`, cloud-init, dọn khi cấp phát hỏng | Máy ảo thật mọc ra trên node, SSH vào được | Chưa làm — chỗ dễ trượt tiến độ nhất |
| 5 | 6 | Bật/tắt/cài lại, gia hạn, quá hạn thì đình chỉ, nhật ký thao tác, ticket hỗ trợ | Máy bị đình chỉ đúng hạn, không cần ai bấm tay | Chưa làm |
| 6 | 7 | CI/CD GitHub Actions lên VPS thật, nginx + HTTPS, kiểm thử toàn luồng | Đẩy mã lên nhánh chính là tự lên máy thật | Chưa làm |

Tuần 8 dành cho báo cáo, ERD, sơ đồ và dữ liệu diễn thử — không nằm trong sáu giai đoạn thi
công. Console VNC (noVNC) chỉ làm nếu giai đoạn 4 xong sớm.

Hai việc giai đoạn 1 cố ý để lại: phân quyền theo vai trò (`role.mw.js` viết rồi nhưng chưa
gắn đường API nào) gắn vào từ **giai đoạn 2** khi có đường dành riêng cho quản trị; đổi
`trust proxy` về `1` ở **giai đoạn 6** khi nginx đứng trước.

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

## Nghiệm thu giai đoạn 1

Đo trên VPS đồ án ngày **29/12/2026**, một lượt chạy duy nhất trên ba thùng đang sống:
**75 phép đạt, 0 phép hỏng**. Phần lớn phép gọi qua cổng 3000 — đúng đường người dùng đi
(trình duyệt → Next.js → `api` → MySQL), không gọi tắt vào `api`.

| Nhóm | Đạt | Nội dung |
|---|---|---|
| A. Hạ tầng | 6 | ba thùng `running`, `db` khoẻ, `/healthz` ×2, trang chủ, `/dang-nhap` |
| B. Cơ sở dữ liệu | 9 | 20 bảng · 2 vùng · 4 gói · 8 hệ điều hành · 2 tài khoản seed · ví 500.000 đ · `schema_migrations` có vết · mật khẩu băm `$2b$` · refresh token chỉ lưu bản băm 64 ký tự |
| C. Đăng ký | 7 | `201 {userId}` và **không** phát token (buộc đăng nhập) · trùng email `409` · mật khẩu dưới 8 ký tự `400` · email sai định dạng `400` · ví tự tạo kèm |
| D. Đăng nhập | 7 | hai vai trò `admin` / `customer` đúng · sai mật khẩu `401` · email không tồn tại `401` · thân phản hồi không lọt mật khẩu băm |
| E. Token và `/me` | 9 | `/me` có token `200` · không token `401` · token rác `401` · làm mới cấp cặp mới · **refresh token xoay** · token cũ `401` ngay · thiếu trường `400` |
| F. Đăng xuất | 9 | thu hồi đúng một phiên · phiên còn lại vẫn sống · gọi lại cùng token báo `revoked: 0` · token bịa đặt và thiếu trường đều `200` (cố ý im lặng, không để lộ token nào có thật) |
| G. Đổi mật khẩu | 12 | sai mật khẩu cũ `400` · đặt trùng mật khẩu cũ `400` · đổi xong **thu hồi đúng số phiên đang sống** · mật khẩu cũ hết tác dụng · mật khẩu mới vào được · không token `401` |
| H. Giới hạn lượt gọi | 7 | lượt thứ 11 `429` kèm `Retry-After` · IP giả `X-Forwarded-For` và `X-Real-IP` đều không lách được · mật khẩu đúng lúc bị chặn vẫn `429` · `/me` và `/register` không bị `/login` kéo theo |
| I. Sạch sẽ | 4 | lịch sử commit không dấu vết sinh tự động · `.env` ngoài git · `node_modules` `.next` ngoài git · mã nguồn `api/src` `web` không chứa bí mật |
| J. Trả lại hiện trạng | 5 | xoá tài khoản do bộ đo sinh ra, thu hồi mọi phiên, CSDL còn đúng 2 tài khoản seed, không ví mồ côi, đăng nhập seed vẫn chạy |

Riêng `/dang-nhap` còn được nghiệm thu trên **Chrome thật**: đăng nhập hai vai trò, sai mật
khẩu hiện chữ đỏ, gõ sai 11 lần hiện đúng câu "đợi N giây", nút khoá lúc đang gửi,
`localStorage` chỉ chứa token chứ không chứa mật khẩu, không lỗi JavaScript trên trang.

### Điều bộ đo chỉ ra, cần nhớ cho giai đoạn sau

- **Cả trang dùng chung 10 lượt đăng nhập/phút.** Đã đo thành phép cố định: bắn 10 lượt
  bằng tài khoản này thì tài khoản **khác** gõ đúng mật khẩu cũng bị `429`. Vì `trust proxy`
  = 0 và mọi khách đều đi qua thùng `web` nên `api` chỉ thấy một IP. Chấp nhận được ở quy mô
  đồ án; dựng nginx xong thì đổi `trust proxy` về 1 để đếm riêng từng khách.
- **Số đếm nằm trong bộ nhớ tiến trình `api`** — khởi động lại thùng là về 0. Trong bộ đo,
  chính `docker compose restart api` được dùng để xoá số đếm giữa hai phép.
- **Access token cấp trong cùng một giây thì giống hệt nhau** (ruột JWT chỉ có `sub`, `role`,
  `iat`, `exp` — trùng giây thì trùng chuỗi). Không phải lỗi, nhưng đừng dựa vào "token mới
  phải khác token cũ" để kiểm tra bất cứ điều gì.

### Chưa nghiệm thu được — nói rõ để không hiểu nhầm

- **Phân quyền theo vai trò:** `role.mw.js` đã viết nhưng giai đoạn 1 **chưa gắn vào đường
  API nào**, nên chưa có phép đo `403` thật. Thử được từ giai đoạn 2, khi có đường dành
  riêng cho quản trị.
- **Truy cập từ Internet:** mọi phép đo đi qua `127.0.0.1` ngay trên VPS vì ba cổng cố ý chỉ
  nghe nội bộ. Mở từ máy cá nhân thì chuyển tiếp cổng
  `ssh -L 3000:127.0.0.1:3000 root@<ip-vps>` rồi vào <http://localhost:3000/dang-nhap>.
  Mở thẳng ra Internet phải chờ nginx + HTTPS ở giai đoạn 6, vì trang đăng nhập hiện chạy
  HTTP trần.
- **Mật khẩu tài khoản thử** (`MatKhauThu@123`) nằm trong `db/seed-dev.js` là **cố ý** — tệp
  chỉ dùng khi phát triển, bản triển khai thật không chạy `npm run seed`.

## Nhóm sản phẩm và cấu hình gói

Gói không còn phân nhóm bằng cột `ENUM` viết cứng: nhóm là bảng **`plan_groups`** thật
(migration `004_plan_groups.sql`), quản trị thêm / sửa / bật tắt / xoá ngay trong `/admin`.

| Cột `plan_groups` | Ý nghĩa |
|---|---|
| `code` (UNIQUE, `^[a-z0-9-]{2,30}$`) | mã nhóm, đồng thời là đường dẫn `/vps/<code>` |
| `name` | tên hiển thị trên menu, trang chủ, thẻ gói |
| `mo_ta`, `bo_xu_ly`, `luu_tru`, `do_tin_cay` | chữ quảng cáo của trang sản phẩm (trước đây viết cứng trong mã) |
| `sort_order`, `is_active` | thứ tự trên menu / trang chủ, và bật tắt cả nhóm |

`plans.group_id` là khoá ngoại `NOT NULL` trỏ vào `plan_groups`; cột `product_line` đã bỏ.

**Mặt tiền chạy theo CSDL.** Một đường động `/vps/[ma]` thay hai thư mục `vps-global/`,
`vps-storage/`. Mã lạ hoặc nhóm đang tắt trả **HTTP 404 thật** (trang dựng phía máy chủ rồi
gọi `notFound()`). Hai đường cũ chuyển hướng **308** sang `/vps/global`, `/vps/storage`. Menu
Sản phẩm, chân trang, thanh lọc và thẻ nhóm ở trang chủ đều sinh từ `GET /api/catalog/groups`.

**Lọc hai lớp.** Gói hiện cho khách khi gói `is_active = 1` **và** nhóm chứa nó cũng đang bật
— y luật hệ điều hành / vùng. Tắt một nhóm là mọi gói của nhóm biến khỏi trang chủ, bảng giá
và khối "Tiêu biểu", không phải tắt từng gói.

**Luật xoá.** Xoá thật khi chưa ai dùng; vướng thì `409` kèm câu tiếng Việt, không để lỗi khoá
ngoại nổi lên thành `500`:

- gói: đếm `order_items.plan_id` và `vms.plan_id` → *"Gói này đã có N đơn hàng và M máy chủ,
  không xoá được — hãy tắt bán"* (vế bằng 0 thì bỏ);
- nhóm: đếm `plans.group_id` → *"Nhóm còn N gói, hãy chuyển các gói sang nhóm khác trước"*.

Luật cũ giữ nguyên: giá năm không thấp hơn giá tháng; không tắt được gói / vùng / **nhóm**
cuối cùng đang bật. Cấu hình máy kiểm khoảng: vCPU 1–64, RAM 512–262144 MB, đĩa 10–8192 GB.

| Đường | Việc |
|---|---|
| `GET /api/catalog/groups` | nhóm đang bán, sắp theo `sort_order` |
| `GET /api/catalog/plans?group=<mã>` | gói đang bán của nhóm (thay `?line=` cũ); mã sai định dạng → `400` |
| `GET /api/admin/catalog` 🔒 | `{ groups, regions, plans, os }` đủ trường |
| `POST /api/admin/groups` · `PATCH /api/admin/groups/:id` 🔒 | thêm / sửa nhóm (`409` mã trùng) |
| `PATCH /api/admin/groups/:id/active` · `…/thu-tu` 🔒 | bật tắt · đổi chỗ với nhóm liền kề (`huong: len\|xuong`) |
| `DELETE /api/admin/groups/:id` 🔒 | xoá nhóm (`409` nếu còn gói) |
| `POST /api/admin/plans` · `PATCH /api/admin/plans/:id` 🔒 | thêm gói · sửa đủ cột (mã, nhóm, vCPU, RAM, đĩa, băng thông, giá, tiêu biểu) |
| `DELETE /api/admin/plans/:id` 🔒 | xoá gói (`409` nếu đã có đơn / máy) |

🔒 ở bảng này = admin (`authMw + roleMw('admin')`); khách gọi thẳng nhận `403`.

**Màn quản trị** `/admin/danh-muc` chia ba thẻ `?tab=goi | vung | he-dieu-hanh`. Thẻ Gói là
bảng lồng nhóm → gói theo mẫu WHMCS (dòng xám là nhóm, có ▲▼ đổi thứ tự); nhóm sửa bằng hộp
thoại, cấu hình một gói sửa ở trang riêng `/admin/danh-muc/goi/[id]` (thêm mới: `/goi/moi`).

**Nghiệm thu 31/12/2026** bằng Chrome thật trên `https://namahv.io.vn`: **51/51 phép đạt**
theo bảy nhóm — A vòng đời nhóm 10/10 · B chặn xoá 5/5 · C cấu hình gói ra mặt tiền 4/4 · D lọc
hai lớp 10/10 · E luật cũ 9/9 · F hồi quy 8/8 · G quyền 4/4. Phép B dùng **dữ liệu dựng tay**
(một `orders` + một `order_items` chèn thẳng MySQL vì đặt hàng là việc của GĐ3), đo xong đã
xoá — `orders` về 0. Bộ đo để ngoài kho.

## Khu khách hàng

Khách đăng nhập xong vào thẳng `/tai-khoan` — khung riêng có thanh bên trái và đầu trang,
tách hẳn khung mặt tiền và khung `/admin`. Phiên khách giữ ở khoá `vps_portal_phien`, phiên
quản trị ở `vps_portal_phien_admin`, nên đăng nhập hai khu trên cùng trình duyệt không đè nhau.

| Mục thanh bên | Đường | Trạng thái |
|---|---|---|
| Trang chủ | `/tai-khoan` | Xong |
| Máy chủ của tôi | `/tai-khoan/may-chu` | Mờ — chờ GĐ4 cấp máy thật |
| Đặt máy chủ mới | `/` | Xong (dẫn ra mặt tiền) |
| Đơn hàng | `/tai-khoan/don-hang` | Mờ — GĐ3 |
| Hoá đơn | `/tai-khoan/hoa-don` | Mờ — GĐ3 |
| Ví & nạp tiền | `/tai-khoan/vi` | Mờ — GĐ3 |
| Thông tin tài khoản | `/tai-khoan/ho-so` | Mờ — GĐ5 |
| Yêu cầu hỗ trợ | `/tai-khoan/ho-tro` | Mờ — việc ticket |

Mục "mờ" dùng `<ChuaLam>`: thấy hình hài nhưng không bấm được, **không có trang rỗng nào**.
Bốn ô thống kê ở trang chủ (Máy chủ · Đơn hàng · Hoá đơn chưa trả · Số dư ví) hiện dấu `—`
kèm chữ *đang dựng* vì chưa có API nào đứng sau — mở việc nhỏ nào thì truyền số thật vào
`<TheSo so={...}>` của việc đó, không hiện số 0 giả.

Lớp canh `tai-khoan/_phan/Canh.js` chỉ là hàng rào tiện lợi phía trình duyệt: chưa có phiên
thì đẩy về `/dang-nhap?tiep=<đường đang vào>`, đăng nhập xong quay lại đúng chỗ đó (chỉ nhận
đường dẫn nội bộ). Hàng rào thật vẫn là `authMw` trên từng API.

**Nghiệm thu 02/01/2027** bằng Chrome thật trên `https://namahv.io.vn`: **19/19 phép đạt** —
A chặn khách vãng lai 1/1 · B khung và bảng điều khiển 5/5 · C mục mờ không bấm được 3/3 ·
D ngăn kéo 390px 3/3 · E chip tài khoản 1/1 · F–G đăng xuất và tách phiên 6/6. Bộ đo để ngoài kho.

## Quy ước làm việc

- Nhánh: `main` (chạy được) ← `feature/*`. Việc lớn thì gộp bằng Pull Request.
- Commit theo Conventional Commits, thông điệp gọn, nói đúng phạm vi và tên chức năng:
  `feat(wallet): walletService.deduct`, `fix(api): chan dat don trung`, `docs: README`.
- Không commit bí mật: mật khẩu, khoá JWT, token Proxmox chỉ nằm trong `.env`;
  khi triển khai thì dùng GitHub Secrets.
- Không commit `node_modules/`, `.next/`, tệp nhật ký.
- Mọi lệnh gọi Proxmox phải đi qua `api/src/proxmox/` và phải ghi nhật ký trước khi gọi.
