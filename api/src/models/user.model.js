'use strict';
// SQL thuan cho bang users. Khong chua luat nghiep vu.
const { chay } = require('../../db/mysql');

async function findByEmail(email, conn) {
  const rows = await chay(conn)('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  return rows[0] ?? null;
}

async function findById(id, conn) {
  const rows = await chay(conn)(
    'SELECT id, email, full_name, phone, role, status FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}

// Tach rieng khoi findById: chi lay ban bam mat khau o dung cho can so sanh, khong de no
// di theo moi cau truy van roi lo ra ngoai JSON.
async function findByIdWithHash(id, conn) {
  const rows = await chay(conn)(
    'SELECT id, password_hash, status FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}

async function create({ email, passwordHash, fullName, phone = null }, conn) {
  const r = await chay(conn)(
    'INSERT INTO users (email, password_hash, full_name, phone) VALUES (?,?,?,?)',
    [email, passwordHash, fullName, phone]);
  return r.insertId;
}

async function updatePassword(id, passwordHash, conn) {
  const r = await chay(conn)(
    'UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
  return r.affectedRows;
}

module.exports = { findByEmail, findById, findByIdWithHash, create, updatePassword };
