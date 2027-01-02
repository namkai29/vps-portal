'use strict';
// SQL thuan cho bang plan_groups.
const { chay } = require('../../db/mysql');

const COT = `id, code, name, mo_ta, bo_xu_ly, luu_tru, do_tin_cay,
             sort_order, is_active`;

/** Sap theo sort_order roi id: thu tu nay la thu tu hien tren menu va trang chu. */
async function findAll({ chiBat = false } = {}, conn) {
  const dieuKien = chiBat ? 'WHERE is_active = 1' : '';
  return chay(conn)(`SELECT ${COT} FROM plan_groups ${dieuKien} ORDER BY sort_order, id`);
}

async function findById(id, conn) {
  const rows = await chay(conn)(`SELECT ${COT} FROM plan_groups WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

async function findByCode(code, conn) {
  const rows = await chay(conn)(`SELECT ${COT} FROM plan_groups WHERE code = ? LIMIT 1`, [code]);
  return rows[0] ?? null;
}

async function themMoi(t, conn) {
  const r = await chay(conn)(
    `INSERT INTO plan_groups (code, name, mo_ta, bo_xu_ly, luu_tru, do_tin_cay, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [t.code, t.name, t.moTa, t.boXuLy, t.luuTru, t.doTinCay, t.sortOrder, t.isActive],
  );
  return r.insertId;
}

/** Ten cot la hang viet cung trong ma, khong lay tu nguoi dung. */
async function capNhat(id, t, conn) {
  const anhXa = {
    code: 'code', name: 'name', moTa: 'mo_ta', boXuLy: 'bo_xu_ly',
    luuTru: 'luu_tru', doTinCay: 'do_tin_cay', sortOrder: 'sort_order',
  };
  const cot = [];
  const giaTri = [];
  for (const [khoa, ten] of Object.entries(anhXa)) {
    if (t[khoa] !== undefined) { cot.push(`${ten} = ?`); giaTri.push(t[khoa]); }
  }
  if (cot.length === 0) return 0;
  giaTri.push(id);
  const r = await chay(conn)(`UPDATE plan_groups SET ${cot.join(', ')} WHERE id = ?`, giaTri);
  return r.affectedRows;
}

async function datActive(id, isActive, conn) {
  const r = await chay(conn)('UPDATE plan_groups SET is_active = ? WHERE id = ?', [isActive, id]);
  return r.affectedRows;
}

async function xoa(id, conn) {
  const r = await chay(conn)('DELETE FROM plan_groups WHERE id = ?', [id]);
  return r.affectedRows;
}

async function demDangBat(conn) {
  const rows = await chay(conn)('SELECT COUNT(*) AS n FROM plan_groups WHERE is_active = 1');
  return Number(rows[0].n);
}

/** Dem goi thuoc nhom — nhom con goi thi khong xoa duoc (khoa ngoai fk_plans_group). */
async function demGoi(id, conn) {
  const rows = await chay(conn)('SELECT COUNT(*) AS n FROM plans WHERE group_id = ?', [id]);
  return Number(rows[0].n);
}

async function thuTuLonNhat(conn) {
  const rows = await chay(conn)('SELECT COALESCE(MAX(sort_order), 0) AS n FROM plan_groups');
  return Number(rows[0].n);
}

/** Hoan doi sort_order cua hai nhom. Goi trong giao dich o tang service. */
async function doiThuTu(idA, idB, conn) {
  const a = await findById(idA, conn);
  const b = await findById(idB, conn);
  await chay(conn)('UPDATE plan_groups SET sort_order = ? WHERE id = ?', [b.sort_order, idA]);
  await chay(conn)('UPDATE plan_groups SET sort_order = ? WHERE id = ?', [a.sort_order, idB]);
}

module.exports = {
  findAll, findById, findByCode, themMoi, capNhat, datActive, xoa,
  demDangBat, demGoi, thuTuLonNhat, doiThuTu,
};
