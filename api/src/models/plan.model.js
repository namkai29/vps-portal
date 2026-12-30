'use strict';
// SQL thuan cho bang plans.
const { chay } = require('../../db/mysql');

const COT = `id, code, product_line, name, vcpu, ram_mb, disk_gb, bandwidth,
             price_month, price_year, is_active, is_featured`;

/**
 * Sap theo gia thang tang dan: bang gia doc tu re den dat.
 * `line` loc theo dong san pham ('global' | 'storage'); bo trong thi lay ca hai.
 * Ten cot trong menh de WHERE la hang viet cung, gia tri luon di qua tham so `?`.
 */
async function findAll({ chiBat = false, line = null } = {}, conn) {
  const dk = [];
  const thamSo = [];
  if (chiBat) dk.push('is_active = 1');
  if (line) { dk.push('product_line = ?'); thamSo.push(line); }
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
 * Hien mo: name, bandwidth, price_month, price_year.
 * Muon mo them cot nao thi them mot nhanh o day — khong co cot nao bi cam vinh vien.
 * Ten cot o day la hang viet cung trong ma, khong lay tu nguoi dung.
 */
async function capNhat(id, truong, conn) {
  const cot = [];
  const giaTri = [];
  if (truong.name !== undefined) { cot.push('name = ?'); giaTri.push(truong.name); }
  if (truong.bandwidth !== undefined) { cot.push('bandwidth = ?'); giaTri.push(truong.bandwidth); }
  if (truong.priceMonth !== undefined) { cot.push('price_month = ?'); giaTri.push(truong.priceMonth); }
  if (truong.priceYear !== undefined) { cot.push('price_year = ?'); giaTri.push(truong.priceYear); }
  if (cot.length === 0) return 0;
  giaTri.push(id);
  const r = await chay(conn)(`UPDATE plans SET ${cot.join(', ')} WHERE id = ?`, giaTri);
  return r.affectedRows;
}

async function datActive(id, isActive, conn) {
  const r = await chay(conn)('UPDATE plans SET is_active = ? WHERE id = ?', [isActive, id]);
  return r.affectedRows;
}

async function demDangBat(conn) {
  const rows = await chay(conn)('SELECT COUNT(*) AS n FROM plans WHERE is_active = 1');
  return Number(rows[0].n);
}

module.exports = { findAll, findById, capNhat, datActive, demDangBat };
