-- Nhom san pham tro thanh bang that. Truoc day goi phan nhom bang ENUM product_line, ten
-- hien thi lai viet cung trong trinh duyet (web/app/_phan/thongSo.js) nen quan tri khong
-- doi duoc ten, khong them duoc nhom. Bon cot chu quang cao (mo_ta, bo_xu_ly, luu_tru,
-- do_tin_cay) la chu dang viet cung trong web/app/vps-global/page.js va vps-storage/page.js
-- chuyen vao CSDL: thieu chung thi nhom them moi ra mot trang trong chu.
CREATE TABLE plan_groups (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(30) NOT NULL,
  name VARCHAR(100) NOT NULL,
  mo_ta VARCHAR(500) NOT NULL DEFAULT '',
  bo_xu_ly VARCHAR(120) NOT NULL DEFAULT '',
  luu_tru VARCHAR(120) NOT NULL DEFAULT '',
  do_tin_cay VARCHAR(120) NOT NULL DEFAULT '',
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_plan_groups_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Hai nhom dau tien chep y nguyen chu dang chay tren mat tien hom nay, de sau migration
-- giao dien khach khong doi mot chu nao.
INSERT INTO plan_groups (code, name, mo_ta, bo_xu_ly, luu_tru, do_tin_cay, sort_order) VALUES
  ('global', 'VPS Global',
   'Máy chủ ảo cân bằng giữa hiệu năng xử lý, tốc độ lưu trữ NVMe và chi phí tối ưu, sẵn sàng đáp ứng linh hoạt nhiều quy mô hệ thống khác nhau.',
   'AMD EPYC · RAM ECC', 'NVMe Gen 4 SSD', '99,98% SLA · Giám sát 24/7', 1),
  ('storage', 'VPS Storage',
   'Máy chủ ảo lưu trữ dung lượng lớn, tối ưu cho sao lưu định kỳ, lưu trữ tệp tin và kho dữ liệu doanh nghiệp.',
   'Intel Xeon · RAM ECC', 'NVMe SSD', '99,98% SLA · Bảo vệ dữ liệu', 2);

-- Them NULL truoc de nap du lieu, xong moi siet NOT NULL — doi thu tu la MySQL chan.
ALTER TABLE plans ADD COLUMN group_id BIGINT UNSIGNED NULL AFTER code;

UPDATE plans p JOIN plan_groups g ON g.code = p.product_line SET p.group_id = g.id;

ALTER TABLE plans
  MODIFY COLUMN group_id BIGINT UNSIGNED NOT NULL,
  ADD CONSTRAINT fk_plans_group FOREIGN KEY (group_id) REFERENCES plan_groups(id),
  DROP KEY idx_plans_line,
  ADD KEY idx_plans_group (group_id, price_month),
  DROP COLUMN product_line;
