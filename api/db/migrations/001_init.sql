-- 001_init.sql — luoc do khoi tao cho nen tang ban VPS
-- 18 bang nghiep vu, xep theo thu tu phu thuoc: bang duoc tro toi phai co truoc.
-- Nhom A tai khoan · B danh muc · C ban hang · E ha tang · D tien · nhat ky · F ho tro.

-- ========== Nhom A. Tai khoan (2 bang) ==========

CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  status ENUM('active','locked') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chi giu BAM cua refresh token: lo CSDL thi ke lay duoc cung khong dung lai duoc.
CREATE TABLE refresh_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME NULL,
  ip VARCHAR(45) NULL,
  user_agent VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rt_hash (token_hash),
  KEY ix_rt_user (user_id),
  CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Nhom B. Danh muc (4 bang) ==========

CREATE TABLE regions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(20) NOT NULL,
  name VARCHAR(100) NOT NULL,
  pve_node VARCHAR(50) NOT NULL,
  pve_pool VARCHAR(50) NOT NULL DEFAULT 'DOAN',
  network_bridge VARCHAR(30) NOT NULL,
  vmid_min INT UNSIGNED NOT NULL,
  vmid_max INT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_regions_code (code),
  CONSTRAINT ck_regions_vmid CHECK (vmid_max >= vmid_min)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE plans (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(30) NOT NULL,
  name VARCHAR(100) NOT NULL,
  vcpu SMALLINT UNSIGNED NOT NULL,
  ram_mb INT UNSIGNED NOT NULL,
  disk_gb INT UNSIGNED NOT NULL,
  bandwidth_tb DECIMAL(6,2) NOT NULL,
  price_month DECIMAL(15,2) NOT NULL,
  price_year DECIMAL(15,2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_plans_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE os_templates (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  family ENUM('ubuntu','debian','centos','rocky','windows') NOT NULL,
  pve_template_vmid INT UNSIGNED NOT NULL,
  region_id BIGINT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_os_region_vmid (region_id, pve_template_vmid),
  CONSTRAINT fk_os_region FOREIGN KEY (region_id) REFERENCES regions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE promo_codes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(40) NOT NULL,
  discount_type ENUM('percent','fixed') NOT NULL,
  value DECIMAL(15,2) NOT NULL,
  max_uses INT UNSIGNED NULL,
  used_count INT UNSIGNED NOT NULL DEFAULT 0,
  valid_from DATETIME NOT NULL,
  valid_to DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_promo_code (code),
  CONSTRAINT ck_promo_khoang CHECK (valid_to >= valid_from)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Nhom C. Ban hang (2 bang) ==========

-- dedupe_key: khach bam mua hai lan lien tiep thi don thu hai bi UNIQUE chan lai.
CREATE TABLE orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  region_id BIGINT UNSIGNED NOT NULL,
  status ENUM('pending','paid','provisioning','active','waiting_stock','failed','cancelled')
    NOT NULL DEFAULT 'pending',
  promo_code_id BIGINT UNSIGNED NULL,
  subtotal DECIMAL(15,2) NOT NULL,
  discount DECIMAL(15,2) NOT NULL DEFAULT 0,
  total DECIMAL(15,2) NOT NULL,
  dedupe_key VARCHAR(80) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_dedupe (user_id, dedupe_key),
  KEY ix_orders_user_status (user_id, status),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_orders_region FOREIGN KEY (region_id) REFERENCES regions(id),
  CONSTRAINT fk_orders_promo FOREIGN KEY (promo_code_id) REFERENCES promo_codes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chot gia tai thoi diem dat (unit_price): sau nay doi bang gia khong lam sai don cu.
CREATE TABLE order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  plan_id BIGINT UNSIGNED NOT NULL,
  os_template_id BIGINT UNSIGNED NOT NULL,
  hostname VARCHAR(64) NOT NULL,
  billing_cycle ENUM('month','year') NOT NULL,
  qty SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  unit_price DECIMAL(15,2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_oi_order (order_id),
  CONSTRAINT fk_oi_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_oi_plan FOREIGN KEY (plan_id) REFERENCES plans(id),
  CONSTRAINT fk_oi_os FOREIGN KEY (os_template_id) REFERENCES os_templates(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Nhom E. Ha tang (2 bang) ==========

CREATE TABLE ip_pool (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  region_id BIGINT UNSIGNED NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  gateway VARCHAR(45) NOT NULL,
  netmask VARCHAR(45) NOT NULL,
  status ENUM('free','assigned','reserved') NOT NULL DEFAULT 'free',
  assigned_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_ip_addr (ip_address),
  KEY ix_ip_region_status (region_id, status),
  CONSTRAINT fk_ip_region FOREIGN KEY (region_id) REFERENCES regions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- provision_state: lan theo tung buoc tao may de biet dung o dau ma lui lai.
CREATE TABLE vms (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  order_item_id BIGINT UNSIGNED NOT NULL,
  region_id BIGINT UNSIGNED NOT NULL,
  plan_id BIGINT UNSIGNED NOT NULL,
  os_template_id BIGINT UNSIGNED NOT NULL,
  pve_vmid INT UNSIGNED NULL,
  hostname VARCHAR(64) NOT NULL,
  ip_id BIGINT UNSIGNED NULL,
  status ENUM('creating','running','stopped','suspended','failed','deleted')
    NOT NULL DEFAULT 'creating',
  provision_state ENUM('allocating','cloning','configuring','starting','done','rolled_back')
    NOT NULL DEFAULT 'allocating',
  pve_upid VARCHAR(190) NULL,
  billing_cycle ENUM('month','year') NOT NULL,
  next_due_date DATE NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_vms_pve_vmid (pve_vmid),
  UNIQUE KEY uq_vms_ip (ip_id),
  KEY ix_vms_status_due (status, next_due_date),
  KEY ix_vms_user (user_id),
  CONSTRAINT fk_vms_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_vms_oi FOREIGN KEY (order_item_id) REFERENCES order_items(id),
  CONSTRAINT fk_vms_region FOREIGN KEY (region_id) REFERENCES regions(id),
  CONSTRAINT fk_vms_plan FOREIGN KEY (plan_id) REFERENCES plans(id),
  CONSTRAINT fk_vms_os FOREIGN KEY (os_template_id) REFERENCES os_templates(id),
  CONSTRAINT fk_vms_ip FOREIGN KEY (ip_id) REFERENCES ip_pool(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Hoa don (2 bang, dat sau vms vi co khoa ngoai tro toi vms) ==========

CREATE TABLE invoices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  order_id BIGINT UNSIGNED NULL,
  vm_id BIGINT UNSIGNED NULL,
  invoice_no VARCHAR(30) NOT NULL,
  type ENUM('new','renew') NOT NULL,
  total DECIMAL(15,2) NOT NULL,
  status ENUM('unpaid','paid','overdue','cancelled') NOT NULL DEFAULT 'unpaid',
  due_date DATE NOT NULL,
  paid_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_inv_no (invoice_no),
  KEY ix_inv_status_due (status, due_date),
  KEY ix_inv_user (user_id),
  CONSTRAINT fk_inv_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_inv_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_inv_vm FOREIGN KEY (vm_id) REFERENCES vms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE invoice_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invoice_id BIGINT UNSIGNED NOT NULL,
  description VARCHAR(255) NOT NULL,
  period_start DATE NULL,
  period_end DATE NULL,
  amount DECIMAL(15,2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_ii_invoice (invoice_id),
  CONSTRAINT fk_ii_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Nhom D. Tien (3 bang) ==========

CREATE TABLE wallets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  balance DECIMAL(15,2) NOT NULL DEFAULT 0,
  currency CHAR(3) NOT NULL DEFAULT 'VND',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_wallet_user (user_id),
  CONSTRAINT fk_wallet_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT ck_wallet_balance CHECK (balance >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- balance_after: so du sau moi lan bien dong, de doi soat lai so quy khong can cong don.
CREATE TABLE wallet_transactions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  wallet_id BIGINT UNSIGNED NOT NULL,
  direction ENUM('in','out') NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  balance_after DECIMAL(15,2) NOT NULL,
  ref_type ENUM('topup','invoice','refund','adjust') NOT NULL,
  ref_id BIGINT UNSIGNED NULL,
  note VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_wt_wallet_time (wallet_id, created_at),
  CONSTRAINT fk_wt_wallet FOREIGN KEY (wallet_id) REFERENCES wallets(id),
  CONSTRAINT ck_wt_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Nap tien VietQR: khach chuyen khoan, quan tri doi chieu sao ke roi xac nhan tay.
CREATE TABLE payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  code VARCHAR(30) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  method ENUM('vietqr') NOT NULL DEFAULT 'vietqr',
  status ENUM('pending','confirmed','rejected') NOT NULL DEFAULT 'pending',
  confirmed_by BIGINT UNSIGNED NULL,
  confirmed_at DATETIME NULL,
  bank_ref VARCHAR(100) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pay_code (code),
  KEY ix_pay_user_status (user_id, status),
  CONSTRAINT fk_pay_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_pay_admin FOREIGN KEY (confirmed_by) REFERENCES users(id),
  CONSTRAINT ck_pay_amount CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Nhat ky goi Proxmox (1 bang) ==========

CREATE TABLE pve_audit_log (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NULL,
  vm_id BIGINT UNSIGNED NULL,
  action VARCHAR(40) NOT NULL,
  pve_endpoint VARCHAR(255) NOT NULL,
  request_payload JSON NULL,
  http_status SMALLINT UNSIGNED NULL,
  pve_upid VARCHAR(190) NULL,
  result ENUM('ok','error','timeout') NOT NULL,
  duration_ms INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_audit_vm_time (vm_id, created_at),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_audit_vm FOREIGN KEY (vm_id) REFERENCES vms(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Nhom F. Ho tro (2 bang) ==========

CREATE TABLE tickets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  subject VARCHAR(200) NOT NULL,
  status ENUM('open','answered','closed') NOT NULL DEFAULT 'open',
  last_reply_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_tickets_user_status (user_id, status),
  KEY ix_tickets_status_last (status, last_reply_at),
  CONSTRAINT fk_tickets_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE ticket_replies (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ticket_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  author_role ENUM('customer','admin') NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_tr_ticket (ticket_id, id),
  CONSTRAINT fk_tr_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  CONSTRAINT fk_tr_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========== Bang ky thuat: cong tac he thong ==========

CREATE TABLE settings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  skey VARCHAR(60) NOT NULL,
  svalue VARCHAR(255) NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_settings_key (skey)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AUTO_PROVISION=1: don da tra tien thi tu dong tao may. Dat 0 de tao tay khi can.
INSERT INTO settings (skey, svalue) VALUES ('AUTO_PROVISION', '1');
