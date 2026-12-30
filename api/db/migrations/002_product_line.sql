-- Mau giao dien ban HAI dong san pham: VPS Global (thien CPU/RAM) va VPS Storage (thien dung
-- luong). Bang plans truoc chi co mot dong nen trang chu khong the chia nhom bang du lieu that.
-- Them hai cot de giao dien doc tu CSDL, khong viet cung ten nhom o trinh duyet.
ALTER TABLE plans
  ADD COLUMN product_line ENUM('global','storage') NOT NULL DEFAULT 'global' AFTER code,
  -- Goi duoc dua len khoi "Tieu bieu" o trang chu. Quan tri bat/tat duoc, khong phai sua ma.
  ADD COLUMN is_featured TINYINT(1) NOT NULL DEFAULT 0 AFTER is_active,
  ADD KEY idx_plans_line (product_line, price_month);
