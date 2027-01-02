'use strict';
// Du lieu thu cho moi truong phat trien: danh muc ban hang va tai khoan dang nhap.
// Chay lai bao nhieu lan cung duoc:
//   - danh muc khop theo ma, da co thi cap nhat lai thong so trong tep nay
//   - tai khoan da co thi giu nguyen, KHONG ghi de mat khau dang dung
const bcrypt = require('bcrypt');
const db = require('./mysql');

const MAT_KHAU_THU = 'MatKhauThu@123';
const SO_DU_THU = 500000; // nap san cho khach thu de thu luong mua va gia han

// vmid_min..vmid_max: dai so hieu may ao cap cho khach o tung vung, hai vung khong chong nhau
const VUNG = [
  { code: 'kiev', name: 'Kiev, Ukraine', node: 'PVE-KIEV', bridge: 'vmbr0', min: 9200, max: 9249 },
  { code: 'nl01', name: 'Amsterdam, Hà Lan', node: 'NL01', bridge: 'vmbr0', min: 9250, max: 9299 },
];

// Bang thong ban theo toc do cong: moi goi cung mot chu, quan tri sua duoc trong CSDL.
const BANG_THONG = '300 Mbps · không giới hạn băng thông';

// Nhom san pham (bang plan_groups). Chu quang cao chep y nguyen tu migration 004 — sua
// trong /admin thi chay lai seed se ghi de ve chu goc o day.
const NHOM = [
  {
    code: 'global', name: 'VPS Global', thuTu: 1,
    moTa: 'Máy chủ ảo cân bằng giữa hiệu năng xử lý, tốc độ lưu trữ NVMe và chi phí tối ưu, sẵn sàng đáp ứng linh hoạt nhiều quy mô hệ thống khác nhau.',
    boXuLy: 'AMD EPYC · RAM ECC', luuTru: 'NVMe Gen 4 SSD', doTinCay: '99,98% SLA · Giám sát 24/7',
  },
  {
    code: 'storage', name: 'VPS Storage', thuTu: 2,
    moTa: 'Máy chủ ảo lưu trữ dung lượng lớn, tối ưu cho sao lưu định kỳ, lưu trữ tệp tin và kho dữ liệu doanh nghiệp.',
    boXuLy: 'Intel Xeon · RAM ECC', luuTru: 'NVMe SSD', doTinCay: '99,98% SLA · Bảo vệ dữ liệu',
  },
];

// price_year = 10 thang: dat theo nam duoc mien 2 thang.
// line: MA nhom san pham (plan_groups.code) -- 'global' thien CPU/RAM, 'storage' thien dung luong.
// tieubieu: goi hien o khoi "Tieu bieu" tren trang chu.
const GOI = [
  { code: 'co-ban', line: 'global', name: 'VPS NVME 1', vcpu: 1, ram: 1024, disk: 20, bw: BANG_THONG, thang: 89000, nam: 890000, tieubieu: 0 },
  { code: 'pho-thong', line: 'global', name: 'VPS NVME 2', vcpu: 2, ram: 2048, disk: 40, bw: BANG_THONG, thang: 169000, nam: 1690000, tieubieu: 1 },
  { code: 'nang-cao', line: 'global', name: 'VPS NVME 3', vcpu: 4, ram: 4096, disk: 80, bw: BANG_THONG, thang: 319000, nam: 3190000, tieubieu: 1 },
  { code: 'doanh-nghiep', line: 'global', name: 'VPS NVME 4', vcpu: 8, ram: 8192, disk: 160, bw: BANG_THONG, thang: 599000, nam: 5990000, tieubieu: 0 },
  { code: 'storage-1', line: 'storage', name: 'VPS Storage 1', vcpu: 2, ram: 4096, disk: 250, bw: BANG_THONG, thang: 290000, nam: 2900000, tieubieu: 1 },
  { code: 'storage-2', line: 'storage', name: 'VPS Storage 2', vcpu: 2, ram: 4096, disk: 500, bw: BANG_THONG, thang: 490000, nam: 4900000, tieubieu: 0 },
  { code: 'storage-3', line: 'storage', name: 'VPS Storage 3', vcpu: 4, ram: 8192, disk: 1000, bw: BANG_THONG, thang: 790000, nam: 7900000, tieubieu: 0 },
  { code: 'storage-4', line: 'storage', name: 'VPS Storage 4', vcpu: 4, ram: 8192, disk: 2000, bw: BANG_THONG, thang: 1290000, nam: 12900000, tieubieu: 0 },
];

// vmid cua may mau tren Proxmox, tach khoi dai 9200-9299 danh cho may khach
const HE_DIEU_HANH = [
  { vung: 'kiev', name: 'Ubuntu 24.04 LTS', family: 'ubuntu', vmid: 9101 },
  { vung: 'kiev', name: 'Ubuntu 22.04 LTS', family: 'ubuntu', vmid: 9102 },
  { vung: 'kiev', name: 'Debian 12', family: 'debian', vmid: 9103 },
  { vung: 'kiev', name: 'Rocky Linux 9', family: 'rocky', vmid: 9104 },
  { vung: 'nl01', name: 'Ubuntu 24.04 LTS', family: 'ubuntu', vmid: 9111 },
  { vung: 'nl01', name: 'Ubuntu 22.04 LTS', family: 'ubuntu', vmid: 9112 },
  { vung: 'nl01', name: 'Debian 12', family: 'debian', vmid: 9113 },
  { vung: 'nl01', name: 'Rocky Linux 9', family: 'rocky', vmid: 9114 },
];

const TAI_KHOAN = [
  { email: 'admin@vpsportal.local', ten: 'Quản trị hệ thống', role: 'admin', vi: false },
  { email: 'khach@vpsportal.local', ten: 'Khách hàng thử', role: 'customer', vi: true },
];

async function napVung() {
  for (const v of VUNG) {
    await db.query(
      `INSERT INTO regions (code, name, pve_node, network_bridge, vmid_min, vmid_max)
       VALUES (?,?,?,?,?,?) AS moi
       ON DUPLICATE KEY UPDATE name = moi.name, pve_node = moi.pve_node,
         network_bridge = moi.network_bridge, vmid_min = moi.vmid_min, vmid_max = moi.vmid_max`,
      [v.code, v.name, v.node, v.bridge, v.min, v.max],
    );
  }
  const rows = await db.query('SELECT id, code FROM regions');
  return new Map(rows.map((r) => [r.code, r.id]));
}

// Nhom phai co truoc goi: plans.group_id la khoa ngoai NOT NULL tro vao plan_groups.
async function napNhom() {
  for (const n of NHOM) {
    await db.query(
      `INSERT INTO plan_groups (code, name, mo_ta, bo_xu_ly, luu_tru, do_tin_cay, sort_order)
       VALUES (?,?,?,?,?,?,?) AS moi
       ON DUPLICATE KEY UPDATE name = moi.name, mo_ta = moi.mo_ta, bo_xu_ly = moi.bo_xu_ly,
         luu_tru = moi.luu_tru, do_tin_cay = moi.do_tin_cay, sort_order = moi.sort_order`,
      [n.code, n.name, n.moTa, n.boXuLy, n.luuTru, n.doTinCay, n.thuTu],
    );
  }
  const rows = await db.query('SELECT id, code FROM plan_groups');
  return new Map(rows.map((r) => [r.code, r.id]));
}

async function napGoi(idNhom) {
  for (const g of GOI) {
    const groupId = idNhom.get(g.line);
    if (!groupId) throw new Error(`Khong tim thay nhom ${g.line}`);
    await db.query(
      `INSERT INTO plans (code, group_id, name, vcpu, ram_mb, disk_gb, bandwidth,
                           price_month, price_year, is_featured)
       VALUES (?,?,?,?,?,?,?,?,?,?) AS moi
       ON DUPLICATE KEY UPDATE group_id = moi.group_id, name = moi.name,
         vcpu = moi.vcpu, ram_mb = moi.ram_mb,
         disk_gb = moi.disk_gb, bandwidth = moi.bandwidth,
         price_month = moi.price_month, price_year = moi.price_year,
         is_featured = moi.is_featured`,
      [g.code, groupId, g.name, g.vcpu, g.ram, g.disk, g.bw, g.thang, g.nam, g.tieubieu],
    );
  }
}

async function napHeDieuHanh(idVung) {
  for (const h of HE_DIEU_HANH) {
    const regionId = idVung.get(h.vung);
    if (!regionId) throw new Error(`Khong tim thay vung ${h.vung}`);
    await db.query(
      `INSERT INTO os_templates (name, family, pve_template_vmid, region_id)
       VALUES (?,?,?,?) AS moi
       ON DUPLICATE KEY UPDATE name = moi.name, family = moi.family`,
      [h.name, h.family, h.vmid, regionId],
    );
  }
}

async function napTaiKhoan() {
  for (const t of TAI_KHOAN) {
    // Bam rieng tung tai khoan: moi ban ghi mot chuoi muoi khac nhau
    const bam = await bcrypt.hash(MAT_KHAU_THU, 12);
    await db.query(
      `INSERT IGNORE INTO users (email, password_hash, full_name, role)
       VALUES (?,?,?,?)`,
      [t.email, bam, t.ten, t.role],
    );
    if (!t.vi) continue;

    const [u] = await db.query('SELECT id FROM users WHERE email = ?', [t.email]);
    const coVi = await db.query('SELECT id FROM wallets WHERE user_id = ?', [u.id]);
    if (coVi.length) continue;

    // Vi va but toan ghi trong MOT giao dich: so du luon khop voi so nhat ky
    await db.tx(async (conn) => {
      const [kq] = await conn.execute(
        'INSERT INTO wallets (user_id, balance) VALUES (?,?)', [u.id, SO_DU_THU]);
      await conn.execute(
        `INSERT INTO wallet_transactions (wallet_id, direction, amount, balance_after, ref_type, note)
         VALUES (?,'in',?,?,'adjust','Nap tay cho tai khoan thu')`,
        [kq.insertId, SO_DU_THU, SO_DU_THU],
      );
    });
  }
}

async function main() {
  const idVung = await napVung();
  const idNhom = await napNhom();
  await napGoi(idNhom);
  await napHeDieuHanh(idVung);
  await napTaiKhoan();

  const [dem] = await db.query(`SELECT
    (SELECT COUNT(*) FROM regions) vung,
    (SELECT COUNT(*) FROM plan_groups) nhom,
    (SELECT COUNT(*) FROM plans) goi,
    (SELECT COUNT(*) FROM os_templates) hdh,
    (SELECT COUNT(*) FROM users) nguoi_dung`);
  console.log(`seed xong: ${dem.vung} vung, ${dem.nhom} nhom, ${dem.goi} goi, ${dem.hdh} he dieu hanh, ${dem.nguoi_dung} tai khoan`);
  for (const t of TAI_KHOAN) console.log(`  ${t.role.padEnd(8)} ${t.email} / ${MAT_KHAU_THU}`);
  await db.dong();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
