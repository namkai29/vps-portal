'use strict';
// SQL thuan cho bang plans.
const { chay } = require('../../db/mysql');

const COT = `id, code, group_id, name, vcpu, ram_mb, disk_gb, bandwidth,
             price_month, price_year, is_active, is_featured`;

/**
 * Sap theo gia thang tang dan: bang gia doc tu re den dat.
 * `groupId` loc theo nhom san pham (plan_groups.id); bo trong thi lay moi nhom.
 * Ten cot trong menh de WHERE la hang viet cung, gia tri luon di qua tham so `?`.
 */
async function findAll({ chiBat = false, groupId = null } = {}, conn) {
  const dk = [];
  const thamSo = [];
  if (chiBat) dk.push('is_active = 1');
  if (groupId) { dk.push('group_id = ?'); thamSo.push(groupId); }
  const dieuKien = dk.length ? `WHERE ${dk.join(' AND ')}` : '';
  return chay(conn)(`SELECT ${COT} FROM plans ${dieuKien} ORDER BY price_month`, thamSo);
}

async function findById(id, conn) {
  const rows = await chay(conn)(`SELECT ${COT} FROM plans WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

/**
 * Bang plans la danh muc ban hang: ten, gia va chu ky thuat hien tren trang.
 * Sua o day chi doi thu khach DOC va gia khach TRA, khong dong toi may ao dang chay.
 * Mo du cot: code, group_id, name, cau hinh may (vcpu, ram_mb, disk_gb), bandwidth, hai gia
 * va is_featured. Doi cau hinh o day chi doi goi BAN tu nay ve sau; may ao da cap giu nguyen
 * thong so luc tao (bang vms tu chot).
 * Ten cot o day la hang viet cung trong ma, khong lay tu nguoi dung.
 */
async function capNhat(id, truong, conn) {
  const cot = [];
  const giaTri = [];
  if (truong.code !== undefined) { cot.push('code = ?'); giaTri.push(truong.code); }
  if (truong.groupId !== undefined) { cot.push('group_id = ?'); giaTri.push(truong.groupId); }
  if (truong.name !== undefined) { cot.push('name = ?'); giaTri.push(truong.name); }
  if (truong.vcpu !== undefined) { cot.push('vcpu = ?'); giaTri.push(truong.vcpu); }
  if (truong.ramMb !== undefined) { cot.push('ram_mb = ?'); giaTri.push(truong.ramMb); }
  if (truong.diskGb !== undefined) { cot.push('disk_gb = ?'); giaTri.push(truong.diskGb); }
  if (truong.bandwidth !== undefined) { cot.push('bandwidth = ?'); giaTri.push(truong.bandwidth); }
  if (truong.priceMonth !== undefined) { cot.push('price_month = ?'); giaTri.push(truong.priceMonth); }
  if (truong.priceYear !== undefined) { cot.push('price_year = ?'); giaTri.push(truong.priceYear); }
  if (truong.isFeatured !== undefined) { cot.push('is_featured = ?'); giaTri.push(truong.isFeatured); }
  if (cot.length === 0) return 0;
  giaTri.push(id);
  const r = await chay(conn)(`UPDATE plans SET ${cot.join(', ')} WHERE id = ?`, giaTri);
  return r.affectedRows;
}

async function findByCode(code, conn) {
  const rows = await chay(conn)(`SELECT ${COT} FROM plans WHERE code = ? LIMIT 1`, [code]);
  return rows[0] ?? null;
}

async function themMoi(t, conn) {
  const r = await chay(conn)(
    `INSERT INTO plans (code, group_id, name, vcpu, ram_mb, disk_gb, bandwidth,
                        price_month, price_year, is_active, is_featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [t.code, t.groupId, t.name, t.vcpu, t.ramMb, t.diskGb, t.bandwidth,
     t.priceMonth, t.priceYear, t.isActive, t.isFeatured],
  );
  return r.insertId;
}

async function xoa(id, conn) {
  const r = await chay(conn)('DELETE FROM plans WHERE id = ?', [id]);
  return r.affectedRows;
}

/**
 * Dung HAI khoa ngoai tro toi plans: order_items.plan_id va vms.plan_id.
 * invoice_items KHONG tham chieu goi — no chi co cot description dang chu.
 */
async function demThamChieu(id, conn) {
  const rows = await chay(conn)(
    `SELECT (SELECT COUNT(*) FROM order_items WHERE plan_id = ?) AS don_hang,
            (SELECT COUNT(*) FROM vms WHERE plan_id = ?) AS may_chu`,
    [id, id],
  );
  return { donHang: Number(rows[0].don_hang), mayChu: Number(rows[0].may_chu) };
}

async function datActive(id, isActive, conn) {
  const r = await chay(conn)('UPDATE plans SET is_active = ? WHERE id = ?', [isActive, id]);
  return r.affectedRows;
}

async function demDangBat(conn) {
  const rows = await chay(conn)('SELECT COUNT(*) AS n FROM plans WHERE is_active = 1');
  return Number(rows[0].n);
}

module.exports = {
  findAll, findById, findByCode, themMoi, capNhat, datActive, xoa, demDangBat, demThamChieu,
};
