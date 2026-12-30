'use strict';
// SQL thuan cho bang regions. Tra DU truong — viec cat bot truong la viec cua service.
const { chay } = require('../../db/mysql');

const COT = `id, code, name, pve_node, pve_pool, network_bridge,
             vmid_min, vmid_max, is_active`;

/** chiBat = true thi chi lay vung dang ban. Thu tu co dinh de giao dien khong nhay. */
async function findAll({ chiBat = false } = {}, conn) {
  const dieuKien = chiBat ? 'WHERE is_active = 1' : '';
  return chay(conn)(`SELECT ${COT} FROM regions ${dieuKien} ORDER BY id`);
}

async function findById(id, conn) {
  const rows = await chay(conn)(`SELECT ${COT} FROM regions WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

async function datActive(id, isActive, conn) {
  const r = await chay(conn)('UPDATE regions SET is_active = ? WHERE id = ?', [isActive, id]);
  return r.affectedRows;
}

/** Dem vung dang bat — service dung de chan viec tat mat vung cuoi cung. */
async function demDangBat(conn) {
  const rows = await chay(conn)('SELECT COUNT(*) AS n FROM regions WHERE is_active = 1');
  return Number(rows[0].n);
}

module.exports = { findAll, findById, datActive, demDangBat };
