'use strict';
// SQL thuan cho bang refresh_tokens. Chi luu BAM cua token, khong luu token goc.
const { chay } = require('../../db/mysql');

// Han dung DATE_ADD(NOW()) de han va luc kiem con han deu do bang DONG HO CUA MySQL:
// gio cua tien trinh Node khong con anh huong, khong the lech mui gio.
async function create({ userId, tokenHash, ttlDays, ip = null, userAgent = null }, conn) {
  const r = await chay(conn)(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip, user_agent)
     VALUES (?,?, DATE_ADD(NOW(), INTERVAL ? DAY), ?,?)`,
    [userId, tokenHash, ttlDays, ip, userAgent && String(userAgent).slice(0, 255)]);
  return r.insertId;
}

/** Tim phien CON SONG: chua bi thu hoi va chua het han. Khong thay thi tra null. */
async function findLive(tokenHash, conn) {
  const rows = await chay(conn)(
    `SELECT id, user_id, expires_at FROM refresh_tokens
      WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > NOW()
      LIMIT 1`,
    [tokenHash]);
  return rows[0] ?? null;
}

/**
 * Thu hoi mot phien. Dieu kien `revoked_at IS NULL` nam ngay trong cau UPDATE nen ket qua
 * tra ve 1 chi khi CHINH luot nay thu hoi duoc: hai yeu cau cung doi mot token thi mot ben
 * nhan 1, ben kia nhan 0 — khong bao gio sinh ra hai phien con song tu mot token.
 */
async function revoke(tokenHash, conn) {
  const r = await chay(conn)(
    `UPDATE refresh_tokens SET revoked_at = NOW()
      WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > NOW()`,
    [tokenHash]);
  return r.affectedRows;
}

/** Thu hoi moi phien con song cua mot tai khoan. Dung khi doi mat khau. */
async function revokeAllOfUser(userId, conn) {
  const r = await chay(conn)(
    `UPDATE refresh_tokens SET revoked_at = NOW()
      WHERE user_id = ? AND revoked_at IS NULL AND expires_at > NOW()`,
    [userId]);
  return r.affectedRows;
}

module.exports = { create, findLive, revoke, revokeAllOfUser };
