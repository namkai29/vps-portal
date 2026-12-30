'use strict';
// SQL thuan cho bang os_templates.
const { chay } = require('../../db/mysql');

const COT = 'id, name, family, pve_template_vmid, region_id, is_active';

/**
 * chiBat: chi lay dong is_active = 1 CUA CHINH NO. Luat "tat vung thi keo theo he dieu hanh
 * cua vung" KHONG nam o day — do la luat nghiep vu, service lo.
 */
async function findAll({ chiBat = false, regionId = null } = {}, conn) {
  const dk = [];
  const thamSo = [];
  if (chiBat) dk.push('is_active = 1');
  if (regionId !== null) { dk.push('region_id = ?'); thamSo.push(regionId); }
  const menh = dk.length ? `WHERE ${dk.join(' AND ')}` : '';
  return chay(conn)(`SELECT ${COT} FROM os_templates ${menh} ORDER BY name`, thamSo);
}

async function findById(id, conn) {
  const rows = await chay(conn)(`SELECT ${COT} FROM os_templates WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

async function datActive(id, isActive, conn) {
  const r = await chay(conn)('UPDATE os_templates SET is_active = ? WHERE id = ?',
    [isActive, id]);
  return r.affectedRows;
}

module.exports = { findAll, findById, datActive };
